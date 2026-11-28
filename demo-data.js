(function () {
  'use strict';

  function at(offsetDays, hour) {
    var d = new Date();
    d.setHours(hour || 17, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString();
  }

  var members = [
    { id: 'm1', fullName: 'Anna Puig', initials: 'AP' },
    { id: 'm2', fullName: 'Marc Soler', initials: 'MS' },
    { id: 'm3', fullName: 'Laia Vidal', initials: 'LV' },
    { id: 'm4', fullName: 'Pau Riera', initials: 'PR' }
  ];
  var labels = [
    { id: 'l1', name: 'Mecànica', color: 'sky' },
    { id: 'l2', name: 'Elèctrica', color: 'yellow' },
    { id: 'l3', name: 'PLC', color: 'purple' },
    { id: 'l4', name: 'Software PC', color: 'blue' },
    { id: 'l5', name: 'Proves', color: 'green' },
    { id: 'l6', name: 'Documentació', color: 'orange' }
  ];
  var lists = [
    { id: 'L1', name: 'Per fer' },
    { id: 'L2', name: 'En curs' },
    { id: 'L3', name: 'Revisió' },
    { id: 'L4', name: 'Fet' }
  ];

  function card(id, name, list, start, due, done, labelIds, memberIds) {
    return {
      id: id,
      name: name,
      idList: list,
      start: start === null ? null : at(start, 9),
      due: due === null ? null : at(due, 17),
      dueComplete: done,
      labels: labels.filter(function (l) { return labelIds.indexOf(l.id) >= 0; }),
      members: members.filter(function (m) { return memberIds.indexOf(m.id) >= 0; }),
      url: '#'
    };
  }

  window.TIMELINE_DEMO = {
    board: { name: 'Tauler de mostra', members: members, labels: labels },
    lists: lists,
    cards: [
      card('c1', 'Redisseny del bastidor de la premsa nova', 'L2', -18, 4, false, ['l1'], ['m1']),
      card('c2', 'Comanda del cilindre hidràulic', 'L4', -16, -9, true, ['l1'], ['m1']),
      card('c3', 'Plànols de la placa de refrigeració', 'L2', -6, 9, false, ['l1', 'l6'], ['m1']),
      card('c4', "Distribució de l'armari elèctric", 'L3', -14, -3, false, ['l2'], ['m2']),
      card('c5', 'Cablejat dels relés de seguretat', 'L2', -2, 6, false, ['l2'], ['m2']),
      card('c6', 'Actualitzar els esquemes elèctrics', 'L1', 7, 16, false, ['l2', 'l6'], ['m2']),
      card('c7', 'Rampa de pressió al PLC', 'L2', -12, -2, false, ['l3'], ['m3']),
      card('c8', "Revisió de la llista d'alarmes", 'L3', -4, 1, false, ['l3'], ['m3']),
      card('c9', "Mesurador d'energia per Modbus", 'L1', 3, 13, false, ['l3'], ['m3', 'm4']),
      card('c10', "Pantalla de l'editor de receptes", 'L2', -9, 5, false, ['l4'], ['m4']),
      card('c11', "Exportació de l'informe de cicle", 'L4', -20, -12, true, ['l4'], ['m4']),
      card('c12', "Prova d'acceptació a fàbrica", 'L1', 18, 23, false, ['l5'], ['m1', 'm2', 'm3']),
      card('c13', 'Manual del client, capítol 4', 'L1', null, 11, false, ['l6'], []),
      card('c14', 'Llista de recanvis', 'L1', null, null, false, ['l6'], ['m1']),
      card('c15', 'Triar la bomba de buit', 'L1', null, null, false, ['l1'], [])
    ]
  };
})();
