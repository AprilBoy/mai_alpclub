"use client";

import InquiryForm from "./InquiryForm";
import ClubVkLink from "./ClubVkLink";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

const contactItems = [
  { icon: MapPin, label: "Адрес", value: "Москва, Дубосековская, 13" },
  { icon: Phone, label: "Телефон", value: "+7 (495) 000-00-00" },
  { icon: Mail, label: "Email", value: "alpclub@mai.ru" },
  { icon: Clock, label: "Тренировки", value: "Вт, Чт — 19:00–21:00 / Сб — 11:00–14:00" },
];

export default function Contacts({ showForm }: { showForm: boolean }) {
  return (
    <section
      id="contacts"
      className="section-pad"
      style={{ background: "linear-gradient(180deg, #1b4579 0%, #122f55 100%)" }}
    >
      <div style={{ maxWidth: "1320px", margin: "0 auto" }}>
        <p className="label" style={{ color: "rgba(117,181,208,0.5)", marginBottom: "12px" }}>
          Связь
        </p>
        <h2
          className="display"
          style={{ fontSize: "clamp(40px, 7vw, 88px)", color: "#fff", marginBottom: "64px" }}
        >
          Контакты
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 440px), 1fr))",
            gap: "80px",
          }}
        >
          {/* Contact info */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: showForm
                ? "1fr"
                : "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
              gap: "32px",
              alignContent: "start",
            }}
          >
            {contactItems.map((item) => (
              <div
                key={item.label}
                style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: "40px",
                    height: "40px",
                    border: "1px solid rgba(117,181,208,0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <item.icon size={15} style={{ color: "var(--c-sky)" }} />
                </div>
                <div>
                  <p
                    className="label"
                    style={{ color: "rgba(117,181,208,0.5)", marginBottom: "4px" }}
                  >
                    {item.label}
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-main)",
                      fontSize: "15px",
                      color: "rgba(255,255,255,0.8)",
                      lineHeight: 1.4,
                    }}
                  >
                    {item.value}
                  </p>
                </div>
              </div>
            ))}

            <div>
              <p className="label" style={{ color: "rgba(117,181,208,0.5)", marginBottom: "16px" }}>
                Социальные сети
              </p>
              <ClubVkLink />
            </div>
          </div>

          {showForm && <InquiryForm />}
        </div>
      </div>
    </section>
  );
}
