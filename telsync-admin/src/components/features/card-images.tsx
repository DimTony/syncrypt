
"use client";

import { useState } from "react";

type CardImagesProps = {
  holder: string;
  network: string;
  cardNumber: string;
  cvv: string;
  expiryMonth: string;
  expiryYear: string;
};

export default function CardImages({
  holder,
  network,
  cardNumber,
  cvv,
  expiryMonth,
  expiryYear,
}: CardImagesProps) {
  const [showNumber, setShowNumber] = useState(false);
  const [showCvv, setShowCvv] = useState(false);

  const digits = cardNumber.replace(/\D/g, "");
  const lastFour = digits.slice(-4);

  const maskedNumber = `•••• •••• •••• ${lastFour}`;
  const formattedNumber = digits.replace(/(\d{4})(?=\d)/g, "$1 ");

  return (
    <div className="card-images">
      {/* Front */}
      <button
        type="button"
        className="payment-card front"
        onClick={() => setShowNumber(!showNumber)}
        aria-label={showNumber ? "Hide card details" : "Show card details"}
      >
        <span className="card-brand">{network.toUpperCase()}</span>

        <div className="card-chip" />

        <strong className="card-number">
          {showNumber ? formattedNumber : maskedNumber}
        </strong>

        <div className="card-details">
          <div className="card-holder">
            <small>CARD HOLDER</small>
            <strong>{showNumber ? holder.toUpperCase() : "-"}</strong>
          </div>

          <div className="card-expiry">
            <small>EXPIRES</small>
            <strong>
              {showNumber
                ? `${expiryMonth}/${expiryYear}`
                : "••/••"}
            </strong>
          </div>
        </div>

        <i className="preview-hint">
          Click to {showNumber ? "hide" : "reveal"}
        </i>
      </button>

      {/* Back */}
      <button
        type="button"
        className="payment-card back"
        onClick={() => setShowCvv(!showCvv)}
        aria-label={showCvv ? "Hide CVV" : "Show CVV"}
      >
        <span className="strip" />

        <small>CVV</small>

        <div className="cvv-area">
          <strong>{showCvv ? cvv : "•••"}</strong>
        </div>

        <i className="preview-hint">
          Click to {showCvv ? "hide" : "reveal"}
        </i>
      </button>
    </div>
  );
}
