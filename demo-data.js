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
    { id: 'l1', name: 'Mechanical', color: 'sky' },
    { id: 'l2', name: 'Electrical', color: 'yellow' },
    { id: 'l3', name: 'PLC', color: 'purple' },
    { id: 'l4', name: 'PC software', color: 'blue' },
    { id: 'l5', name: 'Testing', color: 'green' },
    { id: 'l6', name: 'Documentation', color: 'orange' }
  ];
  var lists = [
    { id: 'L1', name: 'To do' },
    { id: 'L2', name: 'In progress' },
    { id: 'L3', name: 'Review' },
    { id: 'L4', name: 'Done' }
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
    board: { name: 'Sample board', members: members, labels: labels },
    lists: lists,
    cards: [
      card('c1', 'Frame redesign for the new press', 'L2', -18, 4, false, ['l1'], ['m1']),
      card('c2', 'Order hydraulic cylinder', 'L4', -16, -9, true, ['l1'], ['m1']),
      card('c3', 'Cooling plate drawings', 'L2', -6, 9, false, ['l1', 'l6'], ['m1']),
      card('c4', 'Electrical cabinet layout', 'L3', -14, -3, false, ['l2'], ['m2']),
      card('c5', 'Wire the safety relays', 'L2', -2, 6, false, ['l2'], ['m2']),
      card('c6', 'Update the electrical schematics', 'L1', 7, 16, false, ['l2', 'l6'], ['m2']),
      card('c7', 'Pressure ramp in the PLC', 'L2', -12, -2, false, ['l3'], ['m3']),
      card('c8', 'Alarm list review', 'L3', -4, 1, false, ['l3'], ['m3']),
      card('c9', 'Energy meter over Modbus', 'L1', 3, 13, false, ['l3'], ['m3', 'm4']),
      card('c10', 'Recipe editor screen', 'L2', -9, 5, false, ['l4'], ['m4']),
      card('c11', 'Cycle report export', 'L4', -20, -12, true, ['l4'], ['m4']),
      card('c12', 'Factory acceptance test', 'L1', 18, 23, false, ['l5'], ['m1', 'm2', 'm3']),
      card('c13', 'Customer manual chapter 4', 'L1', null, 11, false, ['l6'], []),
      card('c14', 'Spare parts list', 'L1', null, null, false, ['l6'], ['m1']),
      card('c15', 'Choose the vacuum pump', 'L1', null, null, false, ['l1'], [])
    ]
  };
})();
