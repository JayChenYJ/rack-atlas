/* Paste the web app's settings from the Firebase console here. They identify the project and are not secret:
   firestore.rules is what keeps each person's lifts private. While firebase is null the site works without accounts. */
window.RACK_CONFIG = {
  firebase: { apiKey: 'AIzaSyBYbSMTeQ1H4I7H-jWe74-YX5ALNvGk3B4', authDomain: 'rack-atlas.firebaseapp.com', projectId: 'rack-atlas', storageBucket: 'rack-atlas.firebasestorage.app', messagingSenderId: '538620364269', appId: '1:538620364269:web:d32436bdfa6e3d9d9d13e4' },
  google: true,
  /* Address of the notification sender in push/, once Cloudflare runs it. Empty hides notifications. */
  push: 'https://rack-atlas-push.jaylifeos.workers.dev'
};
