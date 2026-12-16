"use client";

import { useState } from "react";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";

type CardImagesProps = { holder: string; network: string; last4: string };

export default function CardImages({ holder, network, last4 }: CardImagesProps) {
  const [previewing, setPreviewing] = useState(false);
  const number = `•••• •••• •••• ${last4}`;
  const name = holder.toUpperCase();
  const brand = network.toUpperCase();

  return (
    <>
      <div className="card-images">
        <button className="payment-card front" onClick={() => setPreviewing(true)}>
          <span>{brand}</span>
          <strong>{number}</strong>
          <small>{name}</small>
          <i>Click to preview</i>
        </button>
        <button className="payment-card back" onClick={() => setPreviewing(true)}>
          <span className="strip" />
          <strong>CVV •••</strong>
          <i>Click to preview</i>
        </button>
      </div>
      {previewing && (
        <Modal title="Card image preview" close={() => setPreviewing(false)}>
          <div className="large-card">
            <div className="chip" />
            <strong>{number}</strong>
            <div>
              <span>{name}</span>
              <b>{brand}</b>
            </div>
          </div>
          <p className="preview-note">
            <Icon name="lock" size={14} />
            Sensitive card data is protected and access is logged.
          </p>
        </Modal>
      )}
    </>
  );
}
