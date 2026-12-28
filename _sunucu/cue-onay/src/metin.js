// Onay e-postası metinleri. TASLAK: Melis onaylamadan MOD "acik" yapılmaz.
// k: konu, s: selam, g: gövde paragrafları, i: imza, n: neden geldi + kayıt silme notu
export const METIN = {
  tr: { k: "LampOff Cue bekleme listesine hoş geldin!", s: "Merhaba,", g: ["LampOff Cue’ya gösterdiğin ilgi için teşekkür ederiz. Kaydını aldık!", "Yayınlandığında sana e-posta ile haber vereceğiz."], i: "LampOff Ekibi", n: "Bu e-postayı lampofflighting.com’daki LampOff Cue bekleme listesine bu adres yazıldığı için aldın. Kaydının silinmesini istersen bu e-postayı yanıtlaman yeterli." },
  en: { k: "Welcome to the LampOff Cue waiting list!", s: "Hi,", g: ["Thank you for your interest in LampOff Cue. You’re on the list!", "We’ll email you when it’s released."], i: "The LampOff Team", n: "You received this email because this address was added to the LampOff Cue waiting list on lampofflighting.com. To be removed, just reply to this email." },
  de: { k: "Willkommen auf der Warteliste von LampOff Cue!", s: "Hallo,", g: ["danke für dein Interesse an LampOff Cue. Du stehst auf der Liste!", "Sobald LampOff Cue erscheint, schreiben wir dir eine E-Mail."], i: "Dein LampOff-Team", n: "Du bekommst diese E-Mail, weil diese Adresse auf lampofflighting.com in die Warteliste von LampOff Cue eingetragen wurde. Wenn wir sie löschen sollen, antworte einfach auf diese E-Mail." },
  fr: { k: "Bienvenue sur la liste d’attente de LampOff Cue !", s: "Bonjour,", g: ["Merci de t’intéresser à LampOff Cue. Ton inscription est bien enregistrée !", "Nous t’enverrons un e-mail dès sa sortie."], i: "L’équipe LampOff", n: "Tu reçois cet e-mail parce que cette adresse a été inscrite sur la liste d’attente de LampOff Cue sur lampofflighting.com. Pour la faire supprimer, réponds simplement à cet e-mail." },
  es: { k: "¡Te damos la bienvenida a la lista de espera de LampOff Cue!", s: "Hola:", g: ["Gracias por tu interés en LampOff Cue. ¡Ya estás en la lista!", "Te enviaremos un correo cuando salga."], i: "El equipo de LampOff", n: "Recibes este correo porque esta dirección se apuntó a la lista de espera de LampOff Cue en lampofflighting.com. Si quieres que la borremos, solo tienes que responder a este correo." },
  pt: { k: "Boas-vindas à lista de espera do LampOff Cue!", s: "Olá,", g: ["Obrigado pelo seu interesse no LampOff Cue. Seu cadastro foi recebido!", "Quando ele for lançado, avisaremos você por e-mail."], i: "Equipe LampOff", n: "Você recebeu este e-mail porque este endereço foi cadastrado na lista de espera do LampOff Cue em lampofflighting.com. Para removê-lo, basta responder a este e-mail." },
  zh: { k: "欢迎加入 LampOff Cue 候补名单！", s: "你好，", g: ["感谢你关注 LampOff Cue，我们已收到你的登记！", "正式发布时，我们会通过电子邮件通知你。"], i: "LampOff 团队", n: "你收到这封邮件，是因为有人在 lampofflighting.com 用此邮箱登记了 LampOff Cue 候补名单。如需删除登记，直接回复本邮件即可。" },
  ja: { k: "LampOff Cue 待機リストへのご登録ありがとうございます", s: "こんにちは。", g: ["LampOff Cue に関心をお寄せいただき、ありがとうございます。ご登録を受け付けました。", "リリースの際に、メールでお知らせします。"], i: "LampOff チーム", n: "このメールは、lampofflighting.com の LampOff Cue 待機リストにこのアドレスが登録されたためお送りしています。登録の削除をご希望の場合は、このメールにそのままご返信ください。" },
  ru: { k: "Добро пожаловать в лист ожидания LampOff Cue!", s: "Здравствуйте!", g: ["Спасибо за интерес к LampOff Cue. Мы получили вашу заявку!", "Когда LampOff Cue выйдет, мы сообщим вам по электронной почте."], i: "Команда LampOff", n: "Вы получили это письмо, потому что этот адрес был добавлен в лист ожидания LampOff Cue на lampofflighting.com. Чтобы удалить его, просто ответьте на это письмо." },
  fa: { k: "به فهرست انتظار LampOff Cue خوش آمدی!", s: "سلام،", g: ["از توجهت به LampOff Cue ممنونیم. ثبت‌نامت انجام شد!", "وقتی منتشر شد، با ایمیل خبرت می‌کنیم."], i: "تیم LampOff", n: "این ایمیل را دریافت کرده‌ای چون این نشانی در lampofflighting.com به فهرست انتظار LampOff Cue اضافه شده است. اگر می‌خواهی حذف شود، کافی است به همین ایمیل پاسخ بدهی." },
  ar: { k: "أهلاً بك في قائمة انتظار LampOff Cue!", s: "مرحباً،", g: ["شكراً لاهتمامك بـ LampOff Cue. لقد وصلنا تسجيلك!", "سنخبرك عبر البريد الإلكتروني عند إطلاقه."], i: "فريق LampOff", n: "وصلتك هذه الرسالة لأن هذا العنوان أُضيف إلى قائمة انتظار LampOff Cue على lampofflighting.com. إذا أردت حذفه، يكفي أن تردّ على هذه الرسالة." },
};
export const DILLER = Object.keys(METIN);

export function eposta(dil) {
  const m = METIN[dil];
  if (!m) throw new Error("dil yok");
  const yon = dil === "ar" || dil === "fa" ? "rtl" : "ltr";
  const text = [m.s, ...m.g, m.i, "—", m.n].join("\n\n");
  const p = (t, ek = "") => `<p style="margin:0 0 16px;${ek}">${t}</p>`;
  const html = `<!doctype html><html lang="${dil}" dir="${yon}"><head><meta charset="utf-8"><title>${m.k}</title></head><body style="margin:0;padding:32px 20px;background:#fff;color:#16181d;font:16px/1.6 -apple-system,'Segoe UI',Roboto,Arial,sans-serif"><div style="max-width:520px;margin:0 auto">${p(m.s)}${m.g.map((x) => p(x)).join("")}${p(m.i, "font-weight:600")}${p(m.n, "margin-top:32px;padding-top:16px;border-top:1px solid #dfe2e8;color:#5c6370;font-size:13px")}</div></body></html>`;
  return { subject: m.k, text, html };
}
