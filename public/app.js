const form = document.querySelector('#form');
const rows = document.querySelector('#rows');
const message = document.querySelector('#message');
const cancel = document.querySelector('#cancel');
const title = document.querySelector('#formTitle');
const save = document.querySelector('#save');
let editing = null;

async function request(path = '', options = {}) {
  const response = await fetch('/api/urunler' + path, {
    ...options, headers: { 'Content-Type': 'application/json' }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.mesaj || 'İşlem başarısız.');
  return data;
}
function reset() {
  editing = null; form.reset(); title.textContent = 'Yeni ürün ekle';
  save.textContent = 'Ürün ekle'; cancel.hidden = true;
}
async function load() {
  const products = await request();
  rows.replaceChildren();
  document.querySelector('#count').textContent = products.length + ' kayıt';
  for (const product of products) {
    const tr = document.createElement('tr');
    for (const value of [product.kod, product.ad, product.kategori, product.adet]) {
      const td = document.createElement('td'); td.textContent = value; tr.append(td);
    }
    const actions = document.createElement('td');
    const edit = document.createElement('button');
    edit.textContent = 'Düzenle'; edit.className = 'edit';
    edit.onclick = () => {
      editing = product._id;
      for (const key of ['ad', 'kod', 'kategori', 'adet']) form.elements[key].value = product[key];
      title.textContent = 'Ürün güncelle'; save.textContent = 'Güncelle';
      cancel.hidden = false; form.elements.ad.focus();
    };
    const del = document.createElement('button');
    del.textContent = 'Sil'; del.className = 'delete';
    del.onclick = async () => {
      if (!confirm('Bu ürün silinsin mi?')) return;
      try {
        await request('/' + product._id, { method: 'DELETE' });
        if (editing === product._id) reset();
        await load(); message.textContent = 'Ürün silindi.';
      } catch (error) { message.textContent = error.message; }
    };
    actions.append(edit, del); tr.append(actions); rows.append(tr);
  }
  if (!products.length) {
    const tr = document.createElement('tr'); const td = document.createElement('td');
    td.colSpan = 5; td.textContent = 'Henüz kayıt yok. İlk ürünü ekleyin.'; tr.append(td); rows.append(tr);
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  save.disabled = true;
  try {
    const updating = Boolean(editing);
    await request(updating ? '/' + editing : '', {
      method: updating ? 'PUT' : 'POST',
      body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), adet: form.elements.adet.valueAsNumber })
    });
    reset(); await load(); message.textContent = updating ? 'Ürün güncellendi.' : 'Ürün eklendi.';
  } catch (error) { message.textContent = error.message; }
  finally { save.disabled = false; }
});
cancel.onclick = reset;
load().catch(error => { message.textContent = error.message; });
