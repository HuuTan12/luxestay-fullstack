import React, { useState } from "react";
import { Modal, Button, Form, InputGroup, Spinner, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { phongThueService } from "../../services/phongThue.service.js";
import { aiService } from "../../services/ai.service.js";
import { getImageUrl } from "../../utils/image.js";

const QUICK_PROMPTS = [
  "Tìm phòng ở Đà Lạt giá dưới 60$/đêm",
  "Có căn nào sang trọng có hồ bơi riêng không?",
  "Gợi ý phòng gần biển cho 2 người",
];
function AIConciergeModal({ show, onHide }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Xin chào! Mình là Trợ lý Du lịch LuxeStay. Bạn muốn tìm phòng ở đâu, ngân sách bao nhiêu hay đi mấy người? Cứ nhắn tự nhiên cho mình nhé!",
      rooms: [],
    },
  ]);

  const handleSend = async (customText) => {
    const question = (typeof customText === "string" ? customText : input).trim();
    if (!question || loading) return;

    // 1. Hiện tin nhắn của khách & xóa ô input
    setMessages((prev) => [...prev, { role: "user", text: question, rooms: [] }]);
    setInput("");

    try {
      setLoading(true);

      // 2. Lấy danh sách phòng thật từ Backend làm ngữ cảnh cho AI (RAG)
      const resRooms = await phongThueService.getAll();
      const allRooms = resRooms.content || [];

      // 3. Gửi câu hỏi + dữ liệu phòng sang Gemini AI
      const aiResult = await aiService.askConcierge(question, allRooms);

      // 4. Lọc ra các object phòng khớp với roomIds mà AI trả về
      const suggestedRooms = allRooms.filter((r) =>
        (aiResult.roomIds || []).includes(r.id)
      );

      // 5. Đẩy câu trả lời + thẻ phòng vào khung chat
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: aiResult.reply,
          rooms: suggestedRooms,
        },
      ]);
    } catch (err) {
      console.error("AI Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Xin lỗi, AI đang bận hoặc API Key chưa hợp lệ. Bạn thử lại sau nhé!",
          rooms: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header
        closeButton
        closeVariant="white"
        className="border-0 text-white"
        style={{
          background: "linear-gradient(135deg, #6366F1 0%, #A855F7 50%, #EC4899 100%)",
        }}
      >
        <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2">
          <i className="bi bi-stars"></i>
          <span>Trợ lý Du lịch LuxeStay</span>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4 bg-light" style={{ height: "440px", overflowY: "auto" }}>
        {/* Nút gợi ý nhanh */}
        <div className="d-flex flex-wrap gap-2 mb-3">
          {QUICK_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              className="filter-chip-btn"
              onClick={() => handleSend(prompt)}
            >
              <i className="bi bi-magic text-airbnb"></i>
              <span>{prompt}</span>
            </button>
          ))}
        </div>

        {/* Tin nhắn chat */}
        <div className="d-flex flex-column gap-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`d-flex flex-column ${
                msg.role === "user" ? "align-items-end" : "align-items-start"
              }`}
            >
              <div
                className={`p-3 rounded-4 shadow-sm small ${
                  msg.role === "user" ? "text-white" : "ai-bubble-bot"
                }`}
                style={{
                  maxWidth: "85%",
                  whiteSpace: "pre-line",
                  ...(msg.role === "user"
                    ? { background: "linear-gradient(135deg, #ff385c, #ec4899)" }
                    : {}),
                }}
              >
                {msg.text}
              </div>

              {/* Thẻ phòng gợi ý từ AI */}
              {msg.rooms && msg.rooms.length > 0 && (
                <div className="d-flex flex-column gap-2 mt-2 w-100" style={{ maxWidth: "85%" }}>
                  {msg.rooms.map((phong) => (
                    <Card key={phong.id} className="trip-card-pro overflow-hidden">
                      <div className="d-flex align-items-center p-2 gap-3">
                        <img
                          src={getImageUrl(phong.hinhAnh, undefined, 160)}
                          alt={phong.tenPhong}
                          className="rounded-3 object-fit-cover flex-shrink-0"
                          style={{ width: "64px", height: "64px" }}
                        />
                        <div className="flex-grow-1 overflow-hidden">
                          <div className="fw-bold small text-truncate">{phong.tenPhong}</div>
                          <div className="text-muted" style={{ fontSize: "12px" }}>
                            {phong.viTri?.tinhThanh || "Việt Nam"} ·{" "}
                            <strong className="text-airbnb">${phong.giaTien}/đêm</strong>
                          </div>
                        </div>
                        <Link
                          to={`/detail/${phong.id}`}
                          onClick={onHide}
                          className="btn btn-airbnb btn-sm px-3 flex-shrink-0"
                        >
                          Xem phòng
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="d-flex align-items-center gap-2 text-muted small">
              <Spinner animation="grow" size="sm" variant="primary" />
              <span>AI đang tìm phòng và lên gợi ý cho bạn...</span>
            </div>
          )}
        </div>
      </Modal.Body>

      <Modal.Footer className="border-top ai-modal-footer p-3">
        <Form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="w-100"
        >
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Hỏi AI bất cứ điều gì về chuyến đi của bạn..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="rounded-start-pill ps-3"
            />
            <Button type="submit" disabled={loading} className="btn-ai rounded-end-pill px-4">
              <i className="bi bi-send-fill"></i>
            </Button>
          </InputGroup>
        </Form>
      </Modal.Footer>
    </Modal>
  );
}

export default AIConciergeModal;