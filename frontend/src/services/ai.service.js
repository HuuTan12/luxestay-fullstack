import api from "./api.js";

export const aiService = {
  // 1. Gọi AI Concierge qua Backend (bảo mật API Key trên server)
  async askConcierge(question) {
    const res = await api.post("/ai/concierge", { question }, { timeout: 25000 });
    return res.content;
  },

  // 2. Gọi AI tóm tắt đánh giá qua Backend
  async summarizeReviews(roomName, comments) {
    const res = await api.post(
      "/ai/summarize-reviews",
      { roomName, comments },
      { timeout: 25000 }
    );
    return res.content;
  },
};