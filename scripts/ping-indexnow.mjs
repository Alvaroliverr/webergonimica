// @ts-check
import https from 'node:https';

const HOST = 'www.eldeskops.com';
const KEY = '81a1f37f2a254962c7518465c4452477';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URLS = [
  `https://${HOST}/`,
  `https://${HOST}/sillas-ergonomicas/`,
  `https://${HOST}/escritorios-elevables/`,
  `https://${HOST}/monitores/`,
  `https://${HOST}/calculadora-ergonomica/`,
  `https://${HOST}/guias/black-friday-setups-ergonomia/`,
  `https://${HOST}/guias/accesorios-ergonomicos-menos-60-euros/`,
  `https://${HOST}/guias/cintas-de-andar-escritorio-elevable/`,
  `https://${HOST}/guias/como-elegir-silla-ergonomica/`,
  `https://${HOST}/guias/brazo-monitor-vesa-compatible/`,
  `https://${HOST}/guias/mejores-brazos-monitor-vesa/`,
  `https://${HOST}/guias/ergear-120-vs-songmics-160/`,
  `https://${HOST}/guias/amazon-basics-vs-naspaluro/`,
  `https://${HOST}/guias/protoarc-ec200-vs-sihoo-m18/`,
  `https://${HOST}/guias/protoarc-ec200-vs-ticova/`,
  `https://${HOST}/guias/alternativas-baratas-herman-miller/`,
  `https://${HOST}/guias/asus-vy279hgr-vs-lenovo-l27-4c/`,
  `https://${HOST}/guias/que-monitor-elegir-para-programar/`,
  `https://${HOST}/guias/monitor-para-programar-barato/`,
  `https://${HOST}/guias/silla-ergonomica-vs-silla-gaming/`,
  `https://${HOST}/monitores/lenovo-l27-4c/`,
  `https://${HOST}/monitores/dell-u2724d/`,
  `https://${HOST}/monitores/philips-27e1n1100a/`,
  `https://${HOST}/monitores/ergosolid-f80-brazo/`,
  `https://${HOST}/monitores/koorui-e2711f/`,
  `https://${HOST}/escritorios-elevables/ergear-120x60-blanco/`,
  `https://${HOST}/escritorios-elevables/ergear-160x80-blanco/`,
  `https://${HOST}/escritorios-elevables/flexispot-doble-motor/`,
  `https://${HOST}/escritorios-elevables/devoko-telescopico/`,
  `https://${HOST}/escritorios-elevables/offigo-cajon-usb/`,
  `https://${HOST}/escritorios-elevables/songmics-160x70/`,
  `https://${HOST}/monitores/asus-vy279hgr/`,
  `https://${HOST}/guias/sihoo-m18-vs-hbada-p5/`,
  `https://${HOST}/sillas-ergonomicas/clouvou-ergonomica/`,
  `https://${HOST}/sillas-ergonomicas/sihoo-m18/`,
  `https://${HOST}/sillas-ergonomicas/sihoo-m57/`,
  `https://${HOST}/sillas-ergonomicas/protoarc-ec200/`,
  `https://${HOST}/sillas-ergonomicas/songmics-altura-ajustable/`,
  `https://${HOST}/sillas-ergonomicas/ticova-respaldo-alto/`,
  `https://${HOST}/sillas-ergonomicas/hbada-p5/`,
  `https://${HOST}/guias/sihoo-m18-vs-ticova-respaldo-alto/`,
  `https://${HOST}/guias/silla-ergonomica-para-100-kg/`,
  `https://${HOST}/guias/silla-ergonomica-personas-altas/`,
  `https://${HOST}/sitemap-index.xml`
];

const payload = JSON.stringify({
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: URLS
});

console.log('Enviando solicitud de indexacion instantanea a IndexNow (Bing, Yandex, Seznam)...');
console.log('URLs:', URLS);

const req = https.request(
  {
    hostname: 'api.indexnow.org',
    path: '/indexnow',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload)
    }
  },
  (res) => {
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    res.on('end', () => {
      if (res.statusCode === 200 || res.statusCode === 202) {
        console.log(`[OK] Solicitud aceptada por IndexNow (HTTP ${res.statusCode}). Los buscadores compatibles estan rastreando las URLs.`);
      } else {
        console.log(`[AVISO] Respuesta de IndexNow: HTTP ${res.statusCode} ${res.statusMessage}`);
        if (responseData) console.log(responseData);
      }
    });
  }
);

req.on('error', (err) => {
  console.error('[ERROR] Error al contactar IndexNow:', err.message);
});

req.write(payload);
req.end();
