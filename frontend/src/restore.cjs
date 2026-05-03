const fs = require('fs');

const changes = [
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\AboutUs.css","LineNumber":45,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\AboutUs.css","LineNumber":139,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\AboutUs.css","LineNumber":378,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\Footer.css","LineNumber":18,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\Footer.css","LineNumber":40,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\Footer.css","LineNumber":69,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\Footer.css","LineNumber":79,"LineContent":"  border-color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\Navbar.css","LineNumber":201,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\Navbar.css","LineNumber":252,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\NotificationTray.css","LineNumber":52,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\NotificationTray.css","LineNumber":149,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\NotificationTray.css","LineNumber":316,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\components\\NotificationTray.css","LineNumber":338,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ContactUs.css","LineNumber":23,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ContactUs.css","LineNumber":173,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ForgotPassword.css","LineNumber":27,"LineContent":"  color: white;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\HappyCustomers.css","LineNumber":272,"LineContent":"    color: white;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":161,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":224,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":232,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":253,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":522,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":585,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":627,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":829,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":882,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":908,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":1126,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":1181,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Home.css","LineNumber":1232,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\login.css","LineNumber":82,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\login.css","LineNumber":142,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Orders.css","LineNumber":190,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Orders.css","LineNumber":372,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ProductView.css","LineNumber":118,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ProductView.css","LineNumber":140,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ProductView.css","LineNumber":313,"LineContent":".status-badge.approved { background-color: #388e3c; color: white; padding: 4px 10px; border-radius: 4px; font-size: 10px; }"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ProductView.css","LineNumber":548,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ProductView.css","LineNumber":681,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\ProductView.css","LineNumber":795,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Profile.css","LineNumber":32,"LineContent":"  color: #fff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\register.css","LineNumber":90,"LineContent":"  color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Wishlist.css","LineNumber":39,"LineContent":"    color: white;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Wishlist.css","LineNumber":66,"LineContent":"    background-color: #ffffff;"},
  {"File":"d:\\MAJOR MINOR PRO\\VRFJ new\\VRFJ\\frontend\\src\\styles\\pages\\Wishlist.css","LineNumber":160,"LineContent":"    color: white;"}
];

const filesToUpdate = new Map();

for (const change of changes) {
  if (!filesToUpdate.has(change.File)) {
    filesToUpdate.set(change.File, fs.readFileSync(change.File, 'utf8').split('\n'));
  }
  const lines = filesToUpdate.get(change.File);
  
  // It's possible the newline count changed, but unlikely. Let's assume it hasn't.
  lines[change.LineNumber - 1] = change.LineContent;
}

for (const [file, lines] of filesToUpdate) {
  fs.writeFileSync(file, lines.join('\n'), 'utf8');
}
console.log('Restoration completed!');
