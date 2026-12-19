import { gstService } from "./gst.service.js";

export const gstController = {
  async lookup(req, res, next) {
    try {
      const taxpayer = await gstService.lookupGstin(req.body?.gstin);
      res.json(taxpayer);
    } catch (err) {
      next(err);
    }
  },
};
