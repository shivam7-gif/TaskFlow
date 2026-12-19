import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { authService } from "./auth.service.js";

const COOKIE_NAME = "accessToken";

function setAuthCookie(res, userId) {
    const token = jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "7d" });
    const isProd = env.NODE_ENV === "production";
    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? (env.COOKIE_SAME_SITE || "none") : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    });
}

export const authController = {
    async me(req, res, next) {
        try {
            const data = await authService.getSessionProfile(req.user.id);
            res.json(data);
        } catch (err) {
            next(err);
        }
    },

    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const session = await authService.login(email, password);
            setAuthCookie(res, session.user.id);
            res.json(session);
        } catch (err) {
            next(err);
        }
    },

    async register(req, res, next) {
        try {
            const session = await authService.register(req.body);
            setAuthCookie(res, session.user.id);
            res.status(201).json(session);
        } catch (err) {
            next(err);
        }
    },

    async logout(_req, res) {
        const isProd = env.NODE_ENV === "production";
        res.clearCookie(COOKIE_NAME, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? (env.COOKIE_SAME_SITE || "none") : "lax",
            path: "/",
        });
        res.json({ message: "Signed out." });
    },

    async registerCompany(req, res, next) {
        try {
            const session = await authService.registerCompany(req.body);
            setAuthCookie(res, session.user.id);
            res.status(201).json(session);
        } catch (err) {
            next(err);
        }
    },

    async acceptInvite(req, res, next) {
        try {
            const session = await authService.acceptInvite(req.body);
            setAuthCookie(res, session.user.id);
            res.status(201).json(session);
        } catch (err) {
            next(err);
        }
    },

    async requestReset(req, res, next) {
        try {
            const result = await authService.requestPasswordReset(req.body.email);
            res.json(result);
        } catch (err) {
            next(err);
        }
    },

    async confirmReset(req, res, next) {
        try {
            await authService.confirmPasswordReset(req.body);
            res.json({ message: "Password updated. You can now sign in." });
        } catch (err) {
            next(err);
        }
    },
};
