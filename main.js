const API_URL = "https://dummyjson.com/products";
const limit = 5;

async function getProducts(page = 1) {
  const skip = (page - 1) * limit;
  const res = await axios.get(`${API_URL}?limit=${limit}&skip=${skip}`);
  return res.data;
}

async function displayProducts(page = 1) {
  try {
    const data = await getProducts(page);
    const productsContainer = document.getElementById("products");
    const paginationContainer = document.getElementById("pagination");
    const totalCountElement = document.getElementById("totalCount");

    totalCountElement.textContent = `عدد المنتجات الكلي: ${data.total}`;
    console.log("عدد المنتجات الكلي:", data.total);

    productsContainer.innerHTML = data.products
      .map(
        (p) => `
      <div class="product">
        <h3>${p.title}</h3>
        <p><strong>السعر:</strong> $${p.price}</p>
        <img src="${p.thumbnail}" alt="${p.title}" />
      </div>
    `
      )
      .join("");

    const pages = Math.ceil(data.total / limit);
    let paginationHTML = "";

    paginationHTML += `<li class="page-item"><button class="page-link" ${
      page === 1 ? "disabled" : ""
    } onclick="displayProducts(${page - 1})">&laquo;</button></li>`;

    for (let i = 1; i <= pages; i++) {
      paginationHTML += `<li class="page-item"><button class="page-link ${
        i === page ? "active" : ""
      }" onclick="displayProducts(${i})">${i}</button></li>`;
    }

    paginationHTML += `<li class="page-item"><button class="page-link" ${
      page === pages ? "disabled" : ""
    } onclick="displayProducts(${page + 1})">&raquo;</button></li>`;

    paginationContainer.innerHTML = paginationHTML;
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء جلب المنتجات.");
  }
}

function validateIdAndPrice(id, price) {
  if (!id || id <= 0) {
    alert("يرجى إدخال رقم معرف (ID) صحيح أكبر من صفر.");
    return false;
  }
  if (price === "" || price < 0 || isNaN(price)) {
    alert("السعر يجب أن يكون صفر أو أكبر.");
    return false;
  }
  return true;
}

document.getElementById("getBtn").addEventListener("click", () => displayProducts(1));

document.getElementById("postBtn").addEventListener("click", async () => {
  const title = document.getElementById("postTitle").value.trim();
  const price = Number(document.getElementById("postPrice").value);
  const description = document.getElementById("postDescription").value.trim();

  if (!title) {
    alert("يرجى إدخال عنوان المنتج.");
    return;
  }
  if (price < 0 || isNaN(price)) {
    alert("السعر يجب أن يكون صفر أو أكبر.");
    return;
  }

  try {
    const res = await axios.post(API_URL + "/add", { title, price, description });
    alert("تمت إضافة المنتج: " + res.data.title);
    displayProducts(1);
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء إضافة المنتج.");
  }
});

document.getElementById("putBtn").addEventListener("click", async () => {
  const id = Number(document.getElementById("putId").value);
  const title = document.getElementById("putTitle").value.trim();
  const price = Number(document.getElementById("putPrice").value);
  const description = document.getElementById("putDescription").value.trim();

  if (!validateIdAndPrice(id, price)) return;
  if (!title) {
    alert("يرجى إدخال عنوان المنتج.");
    return;
  }

  try {
    const res = await axios.put(`${API_URL}/${id}`, { title, price, description });
    alert("تم التعديل الكامل للمنتج: " + res.data.title);
    displayProducts();
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء تعديل المنتج.");
  }
});

document.getElementById("patchBtn").addEventListener("click", async () => {
  const id = Number(document.getElementById("patchId").value);
  const price = Number(document.getElementById("patchPrice").value);

  if (!validateIdAndPrice(id, price)) return;

  try {
    const res = await axios.patch(`${API_URL}/${id}`, { price });
    alert("تم تعديل السعر للمنتج: " + res.data.price);
    displayProducts();
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء تعديل السعر.");
  }
});

document.getElementById("deleteBtn").addEventListener("click", async () => {
  const id = Number(document.getElementById("deleteId").value);

  if (!id || id <= 0) {
    alert("يرجى إدخال رقم معرف (ID) صحيح أكبر من صفر.");
    return;
  }

  try {
    await axios.delete(`${API_URL}/${id}`);
    alert("تم حذف المنتج");
    displayProducts();
  } catch (err) {
    console.error(err);
    alert("حدث خطأ أثناء حذف المنتج.");
  }
});
