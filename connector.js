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
          var ctx = {};
          try { ctx = t.getContext() || {}; } catch (e) {}
          return t.modal({
            url: base + 'timeline.html?v=20261128200242',
            args: { theme: ctx.theme || ctx.initialTheme || '' },
            fullscreen: true,
            title: 'Cronograma'
          });
        }
      }];
    }
  });
})();
