"use client";

import { CheckCircle2, Clock3, QrCode, ShoppingBag, UtensilsCrossed } from "lucide-react";

export default function ProjectMockup({
  type,
  shortTitle,
}: {
  type: "qr" | "exam";
  shortTitle: string;
}) {
  if (type === "qr") {
    return (
      <div className="mockupShell mockupQr" aria-hidden="true">
        <div className="mockupTopbar">
          <span className="mockupDot" />
          <span className="mockupDot" />
          <span className="mockupDot" />
          <span className="mockupTag">{shortTitle} · TABLE 04</span>
        </div>

        <div className="mockupQrBody">
          <div className="qrCard">
            <div className="qrGlyphWrap">
              <QrCode size={62} strokeWidth={1.35} />
              <span className="qrScanLine" />
            </div>
            <span className="qrLabel">Scan to order</span>
          </div>

          <div className="menuPreview">
            <div className="menuHead">
              <UtensilsCrossed size={13} />
              <span>Digital Menu</span>
            </div>
            <div className="menuRow">
              <span>Paneer Tikka Bowl</span>
              <b>₹240</b>
            </div>
            <div className="menuRow active">
              <span>Classic Margherita</span>
              <b>₹310</b>
            </div>
            <div className="menuRow">
              <span>Cold Brew Coffee</span>
              <b>₹140</b>
            </div>
            <div className="menuCartBar">
              <ShoppingBag size={12} />
              <span>3 items · Place order</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mockupShell mockupExam" aria-hidden="true">
      <div className="mockupTopbar">
        <span className="mockupDot" />
        <span className="mockupDot" />
        <span className="mockupDot" />
        <span className="mockupTag">{shortTitle} · PORTAL</span>
      </div>

      <div className="mockupExamBody">
        <div className="examHeaderRow">
          <span className="examBadge">Live Test · DSA &amp; Web</span>
          <span className="examTimer">
            <Clock3 size={12} /> 42:18
          </span>
        </div>

        <div className="examProgress">
          <div className="examProgressFill" />
        </div>

        <div className="examQuestionBox">
          <span className="examQNum">Question 14 / 20</span>
          <div className="examLine wide" />
          <div className="examLine mid" />
          <div className="examOptions">
            <div className="examOption">
              <span className="optKey">A</span>
              <span className="optBar short" />
            </div>
            <div className="examOption selected">
              <span className="optKey">B</span>
              <span className="optBar long" />
              <CheckCircle2 size={13} />
            </div>
            <div className="examOption">
              <span className="optKey">C</span>
              <span className="optBar med" />
            </div>
          </div>
        </div>

        <div className="examStatsRow">
          <div>
            <strong>13</strong>
            <span>Answered</span>
          </div>
          <div>
            <strong>Auth</strong>
            <span>Verified</span>
          </div>
          <div>
            <strong>Auto</strong>
            <span>Results</span>
          </div>
        </div>
      </div>
    </div>
  );
}
