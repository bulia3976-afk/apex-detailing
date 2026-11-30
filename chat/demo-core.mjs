export function demoReply(message, c) {
  const q = message.toLowerCase().trim();
  if (/запис|заявк|демоформ|обсудить проект/.test(q)) return {text:c.booking,action:'booking'};
  if (/контакт|телефон|адрес|почт|связ|специалист|оператор/.test(q)) return {text:c.contacts,action:'contact'};
  const asksForEstimate = /цен[аыуе]|стоимост|сто[ия]т|прайс|срок|продолжительност|длительност|как долго|длитс|сколько.*(?:времен|занима|дней|недель|месяц|часов)|когда.*(?:готов|результат|заверш)/.test(q);
  if (asksForEstimate) {
    const service = c.knowledge.find(item => (item.estimatePattern ?? item.pattern).test(q));
    if (service) return { text: service.estimate || service.answer, action: 'booking' };
  }
  if (/цен|стоим|прайс/.test(q)) return {text:c.services[0].price,action:'booking'};
  const answer = c.knowledge.find(k=>k.pattern.test(q));
  if (answer?.service) return {text:answer.answer,action:'service',service:answer.service};
  if (answer) return {text:answer.answer};
  if (/услуг/.test(q)) return {text:c.services.map(s=>s.name).join('\n')};
  if (/час|график|режим работы|распис|когда.*работ/.test(q)) return {text:c.hours};
  if (/^(привет|здравств|добрый)/.test(q)) return {text:c.welcome};
  return {text:'Для уточнения деталей выберите интересующую услугу и перейдите к демонстрационной форме заявки',action:'booking'};
}
