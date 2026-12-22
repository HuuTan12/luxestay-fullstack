import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { aiService } from "../service/ai.service.js";

export const aiController = {
  async concierge(req, res) {
    const result = await aiService.askConcierge(req.body?.question);
    const resData = responseSuccess(result, "Tư vấn AI thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },

  async summarizeReviews(req, res) {
    const { roomName, comments } = req.body || {};
    const summary = await aiService.summarizeReviews(roomName, comments);
    const resData = responseSuccess(summary, "Tóm tắt đánh giá thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },
};