'use strict';
/* UNIWARS · configuración pública de Supabase.
   - La clave "publishable" está pensada para ir en el navegador; la protegen las reglas RLS.
   - NUNCA pongas aquí claves privadas (las de tipo secret o de servicio).
   - emailDomain: dominio del correo interno ficticio (nombre@dominio). Es solo un identificador:
     no se envía ningún correo. NO LO CAMBIES cuando ya existan cuentas, o dejarán de funcionar. */
window.UNIWARS_CONFIG = {
  url: 'https://efbqogdnwvvitucfrabo.supabase.co',
  key: 'sb_publishable_8FDl3XiWmpgg2SUY2O3vVA_gqvYqP7E',
  emailDomain: 'pablopqvd7-bot.github.io'
};
