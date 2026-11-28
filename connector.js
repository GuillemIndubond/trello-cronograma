(function () {
  'use strict';

  var base = window.location.href.replace(/[^/]*$/, '');

  window.TrelloPowerUp.initialize({
    'board-buttons': function () {
      return [{
        icon: {
          dark: base + 'icon-light.svg',
          light: base + 'icon-dark.svg'
        },
        text: 'Cronograma',
        condition: 'always',
        callback: function (t) {
          return t.modal({
            url: base + 'timeline.html?v=20261128194207',
            fullscreen: true,
            title: 'Cronograma'
          });
        }
      }];
    }
  });
})();
