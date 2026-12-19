import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

const resetTokens = new Map();

export const authService = {
    async getSessionProfile(userId) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                department: true,
                managerId: true,
                isActive: true,
                company: {
                    select: {
                        id: true,
                        gstin: true,
                        legalName: true,
                        tradeName: true,
                        gstStatus: true,
                        registrationDate: true,
                        constitutionOfBusiness: true,
                        principalAddress: true,
                        verificationSource: true,
                        verifiedAt: true,
                    },
                },
            },
        });
        if (!user || !user.isActive) throw new ApiError(401, "Account inactive or missing.");
        const { company, ...profile } = user;
        return { user: profile, company };
    },

    async login(email, password) {
        const normalizedEmail = email.trim().toLowerCase();
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user) throw new ApiError(401, "Invalid email or password.");
        if (!user.isActive) throw new ApiError(403, "Account is deactivated.");

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) throw new ApiError(401, "Invalid email or password.");

        return this.getSessionProfile(user.id);
    },

    async register({ name, email, password, companyName }) {
        if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
            throw new ApiError(400, "Name, valid email, and password (min 8 chars) are required.");
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existingUser) throw new ApiError(409, "Email is already in use.");

        const passwordHash = await bcrypt.hash(password, 12);
        const placeholderGstin = `U${crypto.randomBytes(7).toString("hex").toUpperCase()}`.slice(0, 15);

        const created = await prisma.$transaction(async (tx) => {
            const company = await tx.company.create({
                data: {
                    gstin: placeholderGstin,
                    legalName: companyName?.trim() || `${name.trim()}'s Workspace`,
                    verificationSource: "SELF_SIGNUP",
                    verifiedAt: new Date(),
                },
            });

            const user = await tx.user.create({
                data: {
                    companyId: company.id,
                    name: name.trim(),
                    email: normalizedEmail,
                    passwordHash,
                    role: "ADMIN",
                },
            });

            return { company, user };
        });

        return this.getSessionProfile(created.user.id);
    },

    async registerCompany({ gstVerificationToken, admin }) {
        let taxpayer;
        try {
            taxpayer = jwt.verify(gstVerificationToken, env.GST_VERIFY_TOKEN_SECRET);
        } catch {
            throw new ApiError(400, "GST verification expired or invalid. Please re-verify GSTIN.");
        }

        if (!admin?.name?.trim() || !admin?.email?.trim() || !admin?.password || admin.password.length < 8) {
            throw new ApiError(400, "Admin name, email, and password (min 8 chars) are required.");
        }

        const existingCompany = await prisma.company.findUnique({ where: { gstin: taxpayer.gstin } });
        if (existingCompany) throw new ApiError(409, "A company with this GSTIN is already registered.");

        const email = admin.email.trim().toLowerCase();
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) throw new ApiError(409, "Email is already in use.");

        const passwordHash = await bcrypt.hash(admin.password, 12);

        const created = await prisma.$transaction(async (tx) => {
            const company = await tx.company.create({
                data: {
                    gstin: taxpayer.gstin,
                    legalName: taxpayer.legalName,
                    tradeName: taxpayer.tradeName || null,
                    registrationDate: taxpayer.registrationDate || null,
                    gstStatus: taxpayer.gstStatus || null,
                    constitutionOfBusiness: taxpayer.constitutionOfBusiness || null,
                    principalAddress: taxpayer.principalAddress || null,
                    verificationSource: taxpayer.verificationSource,
                    verifiedAt: new Date(taxpayer.verifiedAt),
                },
            });

            const user = await tx.user.create({
                data: {
                    companyId: company.id,
                    name: admin.name.trim(),
                    email,
                    passwordHash,
                    role: "ADMIN",
                },
            });

            return { company, user };
        });

        return this.getSessionProfile(created.user.id);
    },

    async acceptInvite({ token, name, password }) {
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
        const invite = await prisma.invitation.findUnique({ where: { tokenHash } });

        if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
            throw new ApiError(400, "Invitation is invalid or expired.");
        }

        const existing = await prisma.user.findUnique({ where: { email: invite.email } });
        if (existing) throw new ApiError(409, "An account with this email already exists.");

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.$transaction(async (tx) => {
            const createdUser = await tx.user.create({
                data: {
                    companyId: invite.companyId,
                    email: invite.email,
                    name: name.trim(),
                    passwordHash,
                    role: invite.role,
                    managerId: invite.managerId,
                    department: invite.department,
                },
            });

            await tx.invitation.update({
                where: { id: invite.id },
                data: { acceptedAt: new Date() },
            });

            return createdUser;
        });

        return this.getSessionProfile(user.id);
    },

    async requestPasswordReset(email) {
        const normalizedEmail = email.trim().toLowerCase();
        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user || !user.isActive) {
            return { message: "If the account exists, a reset token has been generated." };
        }

        const rawToken = crypto.randomBytes(24).toString("hex");
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
        resetTokens.set(tokenHash, { userId: user.id, expiresAt: Date.now() + 15 * 60 * 1000 });

        const response = { message: "Reset token generated (valid for 15 minutes)." };
        if (env.NODE_ENV !== "production") response.devResetToken = rawToken;
        return response;
    },

    async confirmPasswordReset({ token, newPassword }) {
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
        const entry = resetTokens.get(tokenHash);
        if (!entry || entry.expiresAt < Date.now()) {
            throw new ApiError(400, "Reset token is invalid or expired.");
        }

        resetTokens.delete(tokenHash);
        const passwordHash = await bcrypt.hash(newPassword, 12);
        await prisma.user.update({ where: { id: entry.userId }, data: { passwordHash } });
    },
};
