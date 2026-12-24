/** Opens WhatsApp with the message typed in. Without a number, the person picks the chat. */
export const whatsappLink = (text, number) => `https://wa.me/${number ? `91${number}` : ""}?text=${encodeURIComponent(text)}`;
