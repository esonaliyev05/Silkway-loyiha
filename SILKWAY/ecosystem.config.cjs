// PM2: pm2 start ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [
    {
      name: 'silkway-api',
      cwd: `${__dirname}/backend`,
      script: 'src/index.js',
      // Faqat bitta nusxa: Socket.IO xonalari, so'rov cheklovlari va Telegram bot xotirada ishlaydi.
      // Cluster rejimida jonli xabarlar yo'qoladi va bot ikki marta ulanib qoladi.
      instances: 1,
      exec_mode: 'fork',
      env: { NODE_ENV: 'production' }, // qolgan sozlamalar backend/.env dan
      max_memory_restart: '500M',
      kill_timeout: 11000, // server ochiq so'rovlarni 10 soniyagacha yakunlaydi
      exp_backoff_restart_delay: 200,
      time: true,
      merge_logs: true,
    },
  ],
};
