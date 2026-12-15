"use client";

import { useId } from "react";

export default function InquiryForm({ booking = false }: { booking?: boolean }) {
  const notice = useId();
  return (
    <form
      className="inquiry"
      aria-label={booking ? "Заявка на мероприятие" : "Обратная связь"}
      aria-describedby={notice}
      onSubmit={(event) => event.preventDefault()}
    >
      <p id={notice}>
        {booking ? "Онлайн-запись пока закрыта." : "Приём сообщений через сайт пока закрыт."} Поля
        недоступны, данные не отправляются.
      </p>
      <p>
        {booking
          ? "Для записи и ответа по выбранному мероприятию понадобятся имя и электронная почта. Телефон и комментарий можно будет указать по желанию."
          : "Для ответа на обращение понадобятся электронная почта и сообщение. Имя и тему можно будет указать по желанию."}
      </p>
      <p>Не указывайте сведения о здоровье, паспортные данные или данные других людей.</p>
      {/* Keep collection closed until the operator, documents and server handling are ready. */}
      <fieldset disabled>
        <div className="inquiry-fields">
          <input
            type="text"
            aria-label="Имя"
            placeholder={booking ? "Имя" : "Имя (необязательно)"}
            required={booking}
          />
          <input
            type="email"
            aria-label="Электронная почта"
            placeholder="Электронная почта"
            required
          />
        </div>
        {booking ? (
          <input type="tel" aria-label="Телефон" placeholder="Телефон (необязательно)" />
        ) : (
          <input type="text" aria-label="Тема" placeholder="Тема (необязательно)" />
        )}
        <textarea
          rows={booking ? 3 : 5}
          required={!booking}
          aria-label={booking ? "Комментарий" : "Сообщение"}
          placeholder={booking ? "Комментарий (необязательно)" : "Ваше сообщение"}
        />
        <label className="inquiry-choice">
          <input type="checkbox" required />
          <span>
            Я даю{" "}
            <a href="/consent" target="_blank" rel="noopener noreferrer">
              согласие на обработку персональных данных
            </a>{" "}
            {booking
              ? "для рассмотрения заявки на мероприятие и связи со мной."
              : "для рассмотрения обращения и ответа на него."}
          </span>
        </label>
        <a href="/privacy" target="_blank" rel="noopener noreferrer">
          Политика обработки персональных данных
        </a>
        <button type="submit" className="btn-outline-white">
          Отправить
        </button>
      </fieldset>
    </form>
  );
}
