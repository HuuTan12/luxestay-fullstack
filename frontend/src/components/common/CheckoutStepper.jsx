import React from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";

function CheckoutStepper({ activeStep = 2 }) {
  const { lang } = useLanguage();

  const steps =
    lang === "en"
      ? [
          { id: 1, label: "Reserve Stay" },
          { id: 2, label: "QR Payment" },
          { id: 3, label: "Confirmed" },
        ]
      : [
          { id: 1, label: "Chọn phòng" },
          { id: 2, label: "Quét QR thanh toán" },
          { id: 3, label: "Hoàn tất" },
        ];

  return (
    <div className="checkout-stepper mb-4">
      {steps.map((step, idx) => {
        const done = step.id < activeStep;
        const current = step.id === activeStep;
        return (
          <React.Fragment key={step.id}>
            <div className="checkout-step-item">
              <span
                className={`checkout-step-dot ${
                  done ? "done" : current ? "current" : ""
                }`}
              >
                {done ? <i className="bi bi-check-lg"></i> : step.id}
              </span>
              <span
                className={`small fw-semibold ${
                  current || done ? "text-dark" : "text-muted"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`checkout-step-line ${done ? "done" : ""}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default CheckoutStepper;
