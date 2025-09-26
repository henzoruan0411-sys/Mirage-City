const chavePix = "CHAVE_PIX_AQUI"; // coloque sua chave PIX real
const webhookURL = "SUA_WEBHOOK_AQUI"; // coloque seu webhook Discord

let currentPlan = null;

function openBuyModal(plan, price){
  currentPlan = {plan, price};
  document.getElementById('modalTitle').textContent = `Comprar ${plan}`;
  document.getElementById('chosenPlan').textContent = `${plan} — R$ ${price}`;
  document.getElementById('purchaseNotice').textContent = '';
  document.getElementById('inpId').value = '';
  document.getElementById('inpNick').value = '';
  document.getElementById('inpDiscord').value = '';
  document.getElementById('pixBox').style.display = 'none';
  document.getElementById('modal').style.display = 'flex';
}

function closeModal(){
  document.getElementById('modal').style.display = 'none';
}

function confirmPurchase(){
  const id = document.getElementById('inpId').value.trim();
  const nick = document.getElementById('inpNick').value.trim();
  const discord = document.getElementById('inpDiscord').value.trim();

  if(!id || !nick || !discord){
    document.getElementById('purchaseNotice').textContent = '⚠️ Preencha ID, Nick e Discord.';
    return;
  }

  const orderId = Math.random().toString(36).substring(2,10).toUpperCase();
  const instr = `
✅ Pedido gerado: ${orderId}
Plano: ${currentPlan.plan} — R$ ${currentPlan.price}
📌 Escaneie o QR Code ou copie a chave PIX abaixo
Depois, envie o comprovante no Discord!
  `;
  document.getElementById('purchaseNotice').textContent = instr;

  // Mostrar PIX + botão copiar + QR Code
  document.getElementById('pixKey').textContent = chavePix;
  document.getElementById('pixBox').style.display = 'block';

  // Gerar QRCode
  const qrCanvas = document.getElementById('qrCode');
  const qr = qrcode(0, 'M');
  qr.addData(`pix:${chavePix}|valor:${currentPlan.price}|pedido:${orderId}`);
  qr.make();
  qrCanvas.width = 180;
  qrCanvas.height = 180;
  const ctx = qrCanvas.getContext("2d");
  const tileW = qrCanvas.width / qr.getModuleCount();
  const tileH = qrCanvas.height / qr.getModuleCount();
  for(let row = 0; row < qr.getModuleCount(); row++){
    for(let col = 0; col < qr.getModuleCount(); col++){
      ctx.fillStyle = qr.isDark(row,col) ? "#000" : "#fff";
      ctx.fillRect(col*tileW,row*tileH,tileW,tileH);
    }
  }

  // Enviar para Discord
  fetch(webhookURL, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      embeds: [{
        title: "🛒 Novo Pedido de VIP",
        color: 0x00ff88,
        fields: [
          { name: "ID in-game", value: id, inline: true },
          { name: "Nick", value: nick, inline: true },
          { name: "Discord", value: discord, inline: true },
          { name: "Plano", value: `${currentPlan.plan} — R$ ${currentPlan.price}`, inline: false },
          { name: "ID do Pedido", value: orderId, inline: false }
        ],
        footer: { text: "Mirage City RP - Loja VIP" },
        timestamp: new Date()
      }]
    })
  }).then(r => console.log("✅ Enviado ao Discord")).catch(err => console.error(err));
}

function copyPix(){
  navigator.clipboard.writeText(chavePix).then(()=>{
    alert("✅ Chave PIX copiada!");
  });
}
    