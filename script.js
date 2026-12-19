const STORAGE_KEY = "campusConnectListings";
const sampleItems = [
  {id:"sample-1",type:"lost",name:"Black wireless earbuds",category:"Electronics",date:"2026-12-17",location:"Central Library",description:"Small black case with a few stickers on the lid.",contact:"campus.help@example.com",photo:"",resolved:false},
  {id:"sample-2",type:"found",name:"Blue water bottle",category:"Other",date:"2026-12-18",location:"Block B, first floor",description:"Blue reusable bottle found near the classroom corridor.",contact:"campus.help@example.com",photo:"",resolved:false},
  {id:"sample-3",type:"lost",name:"Engineering notebook",category:"Books & stationery",date:"2026-12-16",location:"Canteen",description:"Spiral notebook with handwritten class notes.",contact:"campus.help@example.com",photo:"",resolved:false}
];

let items = loadItems();
let activeFilter = "all";
const grid = document.getElementById("itemGrid");
const dialog = document.getElementById("itemDialog");
const form = document.getElementById("itemForm");

function loadItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : sampleItems;
  } catch {
    return sampleItems;
  }
}
function saveItems() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
  catch { alert("Could not save this post. The photo may be too large; try a smaller image."); }
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function formatDate(value) {
  if (!value) return "Date not provided";
  return new Date(value + "T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
}
function render() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const visible = items.filter(item => {
    const matchesFilter = activeFilter === "all" || item.type === activeFilter;
    const haystack = [item.name,item.category,item.location,item.description].join(" ").toLowerCase();
    return matchesFilter && haystack.includes(query) && !item.resolved;
  });
  grid.innerHTML = visible.map(item => `
    <article class="item-card">
      <div class="item-photo">${item.photo ? `<img src="${item.photo}" alt="${escapeHTML(item.name)}">` : (item.type === "lost" ? "⌕" : "✓")}</div>
      <div class="item-content">
        <div class="item-top"><span class="status ${item.type}">${item.type.toUpperCase()}</span><span class="category">${escapeHTML(item.category)}</span></div>
        <h3>${escapeHTML(item.name)}</h3>
        <p class="item-description">${escapeHTML(item.description)}</p>
        <div class="item-meta"><span>⌖ ${escapeHTML(item.location)}</span><span>▣ ${formatDate(item.date)}</span><span>✉ ${escapeHTML(item.contact)}</span></div>
        <div class="item-actions"><button class="small-btn resolve" data-action="resolve" data-id="${item.id}">Mark resolved</button><button class="small-btn delete" data-action="delete" data-id="${item.id}">Delete</button></div>
      </div>
    </article>`).join("");
  document.getElementById("emptyState").classList.toggle("hidden", visible.length !== 0);
  document.getElementById("resultsText").textContent = `Showing ${visible.length} item${visible.length === 1 ? "" : "s"}`;
  document.getElementById("totalCount").textContent = items.filter(i=>!i.resolved).length;
  document.getElementById("lostCount").textContent = items.filter(i=>i.type==="lost"&&!i.resolved).length;
  document.getElementById("foundCount").textContent = items.filter(i=>i.type==="found"&&!i.resolved).length;
}
function openForm() {
  form.reset();
  document.getElementById("itemDate").value = new Date().toISOString().slice(0,10);
  dialog.showModal();
}
document.getElementById("reportTop").addEventListener("click",openForm);
document.getElementById("reportHero").addEventListener("click",openForm);
document.getElementById("emptyReport").addEventListener("click",openForm);
document.getElementById("closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog) dialog.close();});
document.getElementById("searchInput").addEventListener("input",render);
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{
  activeFilter=button.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===button));
  render();
}));

form.addEventListener("submit", async event => {
  event.preventDefault();
  const photoFile = document.getElementById("itemPhoto").files[0];
  let photo = "";
  if (photoFile) {
    if (!photoFile.type.startsWith("image/")) { alert("Please choose an image file."); return; }
    if (photoFile.size > 700 * 1024) { alert("Please choose an image smaller than 700 KB for this browser demo."); return; }
    photo = await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=reject;
      reader.readAsDataURL(photoFile);
    });
  }
  const item = {
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    type:document.getElementById("itemType").value,
    name:document.getElementById("itemName").value.trim(),
    category:document.getElementById("itemCategory").value,
    date:document.getElementById("itemDate").value,
    location:document.getElementById("itemLocation").value.trim(),
    description:document.getElementById("itemDescription").value.trim(),
    contact:document.getElementById("itemContact").value.trim(),
    photo,
    resolved:false
  };
  items.unshift(item);
  saveItems();
  render();
  dialog.close();
  document.getElementById("searchInput").value="";
  activeFilter="all";
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));
  render();
});
grid.addEventListener("click",event=>{
  const button=event.target.closest("button[data-action]");
  if(!button) return;
  const id=button.dataset.id;
  if(button.dataset.action==="resolve") {
    if(confirm("Mark this listing as resolved?")) {
      items=items.map(item=>item.id===id?{...item,resolved:true}:item);
      saveItems();render();
    }
  } else if(button.dataset.action==="delete") {
    if(confirm("Delete this listing? This cannot be undone.")) {
      items=items.filter(item=>item.id!==id);
      saveItems();render();
    }
  }
});
render();
