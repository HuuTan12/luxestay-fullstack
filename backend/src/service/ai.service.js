import { GEMINI_API_KEY, GEMINI_MODEL } from "../common/constants/app.constants.js";
import { BadRequestException } from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";

async function callGemini(prompt, expectJson = false) {
  const candidates = [...new Set([GEMINI_MODEL, "gemini-flash-lite-latest", "gemini-flash-latest"].filter(Boolean))];
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    ...(expectJson ? { generationConfig: { responseMimeType: "application/json" } } : {}),
  };

  let lastError = null;
  for (const modelName of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      lastError = new Error(`${modelName} HTTP ${res.status}`);
      continue;
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!text) {
      lastError = new Error(`${modelName} trả về rỗng`);
      continue;
    }
    return expectJson ? JSON.parse(text) : text;
  }

  throw lastError || new Error("Không gọi được Gemini API");
}

function smartFallbackConcierge(question, rooms) {
  const lower = question.toLowerCase();
  const priceMatch = lower.match(/(\d+)\s*\$|dưới\s*(\d+)/);
  const maxPrice = priceMatch ? Number(priceMatch[1] || priceMatch[2]) : null;

  const matched = rooms.filter((r) => {
    const text = `${r.tenPhong} ${r.viTri?.tinhThanh || ""} ${r.viTri?.tenViTri || ""} ${r.moTa || ""}`.toLowerCase();
    const okPrice = maxPrice ? r.giaTien <= maxPrice : true;
    const okPool = lower.includes("hồ bơi") ? r.hoBoi : true;
    const okKeyword =
      (lower.includes("đà lạt") && text.includes("đà lạt")) ||
      (lower.includes("phú quốc") && text.includes("phú quốc")) ||
      (lower.includes("biển") && (text.includes("biển") || text.includes("nha trang") || text.includes("phú quốc") || text.includes("đà nẵng"))) ||
      (!lower.includes("đà lạt") && !lower.includes("phú quốc") && !lower.includes("biển"));
    return okPrice && okPool && okKeyword;
  });

  const picked = (matched.length > 0 ? matched : rooms).slice(0, 3);
  return {
    reply:
      picked.length > 0
        ? `Dựa trên yêu cầu "${question}", LuxeStay gợi ý cho bạn ${picked.length} không gian phù hợp nhất ngay dưới đây!`
        : "Hiện chưa có phòng khớp chính xác, bạn tham khảo các lựa chọn nổi bật bên dưới nhé!",
    roomIds: picked.map((r) => r.id),
  };
}

export const aiService = {
  async askConcierge(question) {
    if (!question?.trim()) {
      throw new BadRequestException("Vui lòng nhập câu hỏi cho Trợ lý AI!");
    }

    // Truy vấn dữ liệu phòng thật từ MySQL (Server-side RAG)
    const rooms = await prisma.phong.findMany({
      take: 30,
      select: {
        id: true,
        tenPhong: true,
        giaTien: true,
        khach: true,
        hoBoi: true,
        bep: true,
        moTa: true,
        viTri: { select: { tenViTri: true, tinhThanh: true } },
      },
    });

    if (!GEMINI_API_KEY) {
      return smartFallbackConcierge(question, rooms);
    }

    const prompt = `Bạn là Trợ lý Du lịch LuxeStay chuyên nghiệp.
Danh sách phòng HIỆN CÓ trong database:
${JSON.stringify(rooms)}

Yêu cầu của khách: "${question.trim()}"

Trả lời bằng JSON thuần (không markdown):
{
  "reply": "Câu trả lời thân thiện bằng tiếng Việt: giải thích lý do chọn phòng và gợi ý nhanh lịch trình ngắn gọn.",
  "roomIds": [mảng tối đa 3 ID số nguyên phù hợp nhất từ danh sách trên]
}`;

    try {
      return await callGemini(prompt, true);
    } catch (err) {
      console.warn("⚠️ Gemini fallback:", err.message);
      return smartFallbackConcierge(question, rooms);
    }
  },

  async summarizeReviews(roomName, comments = []) {
    if (!comments || comments.length === 0) {
      return "Phòng này chưa có đánh giá nào để AI tóm tắt.";
    }

    const avgStar = (
      comments.reduce((sum, c) => sum + (c.saoBinhLuan || 5), 0) / comments.length
    ).toFixed(1);

    if (!GEMINI_API_KEY) {
      return `✨ Tóm tắt nhanh (${comments.length} đánh giá, trung bình ${avgStar}⭐): Khách hàng đánh giá tích cực về không gian và trải nghiệm tại ${roomName}.`;
    }

    const textList = comments.map((c) => `- (${c.saoBinhLuan} sao): ${c.noiDung}`).join("\n");
    const prompt = `Hãy tóm tắt ngắn gọn (3-4 dòng) ưu điểm và lưu ý của phòng "${roomName}" dựa trên các đánh giá sau:\n${textList}`;

    try {
      return await callGemini(prompt, false);
    } catch (err) {
      console.warn("⚠️ Gemini summary fallback:", err.message);
      return `✨ Tóm tắt nhanh (${comments.length} đánh giá, trung bình ${avgStar}⭐): Đa số khách hàng hài lòng với dịch vụ và vị trí tại ${roomName}.`;
    }
  },
};