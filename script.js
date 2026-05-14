/* =========================
    ELEMENTOS DEL DOM
========================= */
const modal = document.getElementById("loginModal");
const btn = document.getElementById("loginBtn");
const loginView = document.getElementById("loginView");
const registerView = document.getElementById("registerView");
const forgotView = document.getElementById("forgotView");

const cartPanel = document.getElementById("cartPanel");
const cartIcon = document.getElementById("cartIcon");

/* =========================
    GESTIÓN DE MODALES
========================= */

// Abrir modal de Login
if (btn) {
    btn.addEventListener("click", () => {
        modal.style.display = "flex";
        showLogin();
    });
}

// Cerrar modal al hacer click afuera del cuadro blanco
window.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// Prevenir recarga de formularios
document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", (e) => e.preventDefault());
});

// Funciones de cambio de vista en el Modal
function showLogin() {
    loginView.style.display = "block";
    registerView.style.display = "none";
    forgotView.style.display = "none";
}

function showRegister() {
    loginView.style.display = "none";
    registerView.style.display = "block";
    forgotView.style.display = "none";
}

function showForgot() {
    loginView.style.display = "none";
    registerView.style.display = "none";
    forgotView.style.display = "block";
}

/* =========================
    LOGIN Y REGISTRO
========================= */

function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function initializeDefaultUsers() {
    let users = getUsers();

    const defaultUsers = [
        {
            name: "Administrador",
            email: "admin@lujmotic.com",
            password: "admin123",
            role: "admin"
        },
        {
            name: "Proveedor",
            email: "proveedor@lujmotic.com",
            password: "proveedor123",
            role: "proveedor"
        }
    ];

    defaultUsers.forEach(defaultUser => {
        const exists = users.find(user => user.email === defaultUser.email);

        if (!exists) {
            users.push(defaultUser);
        }
    });

    saveUsers(users);
}


function registerUser() {
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value.trim();

    if (!name || !email || !password) {
        alert("Por favor completa todos los campos.");
        return;
    }

    const users = getUsers();

    const orders = JSON.parse(localStorage.getItem("orders")) || [];


    const userExists = users.find(user => user.email === email);

    if (userExists) {
        alert("Este correo ya está registrado.");
        return;
    }

    users.push({
    name: name,
    email: email,
    password: password,
    role: "cliente"
});


    saveUsers(users);

    alert("Cuenta creada correctamente. Ahora puedes iniciar sesión.");
    showLogin();
}

function loginUser() {
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value.trim();

    if (!email || !password) {
        alert("Por favor ingresa correo y contraseña.");
        return;
    }

    const users = getUsers();

    const user = users.find(user => user.email === email && user.password === password);

    if (!user) {
        alert("Correo o contraseña incorrectos.");
        return;
    }

if (!user.role) {
    user.role = "cliente";
}


    localStorage.setItem("currentUser", JSON.stringify(user));

    alert("Bienvenido/a " + user.name + " - Rol: " + user.role);


    modal.style.display = "none";

    if (btn) {
        btn.innerText = user.name;
    }

showRolePanel(user);


}
function recoverPassword() {
    const email = document.getElementById("forgot-email").value.trim();
    const msg = document.getElementById("recover-msg");

    if (!email) {
        msg.innerText = "Ingresa tu correo electrónico.";
        return;
    }

    const users = getUsers();
    const userExists = users.find(user => user.email === email);

    if (!userExists) {
        msg.innerText = "No existe una cuenta con ese correo.";
        return;
    }

    msg.innerHTML = `

        <div class="input-field" style="margin-top: 20px;">
            <label>Nueva contraseña</label>
            <input id="new-password" type="password" placeholder="Nueva contraseña">
        </div>

        <button class="btn-premium" onclick="saveNewPassword('${email}')">
            GUARDAR CONTRASEÑA
        </button>
    `;

}

function saveNewPassword(email) {
    const newPassword = document.getElementById("new-password").value.trim();

    if (!newPassword) {
        alert("Escribe una nueva contraseña.");
        return;
    }

    const users = getUsers();
    const userIndex = users.findIndex(user => user.email === email);

    if (userIndex === -1) {
        alert("Usuario no encontrado.");
        return;
    }

    users[userIndex].password = newPassword;
    saveUsers(users);

    alert("Contraseña actualizada correctamente.");

    document.getElementById("forgot-email").value = "";
    document.getElementById("recover-msg").innerHTML = "";

    showLogin();
}

function showRolePanel(user) {
    const panel = document.getElementById("rolePanel");
    const title = document.getElementById("role-title");
    const content = document.getElementById("role-content");

    if (!panel || !title || !content) return;

    panel.style.display = "block";

    if (user.role === "admin") {
        const users = getUsers();

        title.innerText = "Panel Administrador";

        content.innerHTML = `
            <p>Bienvenido/a, ${user.name}</p>
            <p>Usuarios registrados: ${users.length}</p>
            <p>Productos publicados: 8</p>
            <p>Pedidos realizados: ${orders.length}</p>
            <p>Rol actual: Administrador</p>
        `;
    } else if (user.role === "proveedor") {
        title.innerText = "Panel Proveedor";

        content.innerHTML = `
            <p>Bienvenido/a, ${user.name}</p>
            <p>Gestión básica de inventario.</p>
            <p>Productos disponibles para revisión: 8</p>
            <p>Rol actual: Proveedor</p>
        `;
    } else {
        title.innerText = "Panel Cliente";

        content.innerHTML = `
            <p>Bienvenido/a, ${user.name}</p>
            <p>Puedes explorar productos y agregarlos al carrito.</p>
            <p>Rol actual: Cliente</p>
        `;
    }
}

function logoutUser() {
    localStorage.removeItem("currentUser");

    const panel = document.getElementById("rolePanel");

    if (panel) {
        panel.style.display = "none";
    }

    if (btn) {
        btn.innerText = "Iniciar sesión";
    }

    alert("Sesión cerrada correctamente.");
}


/* =========================
    CARRITO DE COMPRAS PRO
========================= */

// Cargar carrito desde LocalStorage o empezar vacío
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Abrir / Cerrar Panel del Carrito al tocar el icono
cartIcon.addEventListener("click", (e) => {
    e.stopPropagation(); // Evita que el evento llegue al document
    const isVisible = cartPanel.style.display === "block";
    cartPanel.style.display = isVisible ? "none" : "block";
    if (!isVisible) renderCart();
});

// Cerrar carrito si se hace click en cualquier parte de la pantalla...
document.addEventListener("click", (e) => {
    // ...PERO solo si el click NO fue dentro del panel ni en el icono
    if (cartPanel.style.display === "block" && 
        !cartPanel.contains(e.target) && 
        !cartIcon.contains(e.target)) {
        cartPanel.style.display = "none";
    }
});

// Agregar Producto
function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }

    saveAndRefresh();
    
    // Feedback: abre el carrito automáticamente al agregar para mostrar el éxito
    cartPanel.style.display = "block";
}

// ELIMINAR PRODUCTO (Actualizado con corrección de cierre)
function removeItem(index, event) {
    // IMPORTANTE: evita que el click en la X cierre todo el panel
    if (event) {
        event.stopPropagation();
    }

    if (cart[index].qty > 1) {
        cart[index].qty -= 1;
    } else {
        cart.splice(index, 1);
    }
    saveAndRefresh();
}

function clearCart() {
    if (cart.length === 0) {
        alert("El carrito ya está vacío.");
        return;
    }

    const confirmClear = confirm("¿Deseas vaciar el carrito?");

    if (!confirmClear) return;

    cart = [];
    saveAndRefresh();

    alert("Carrito vaciado correctamente.");
}

function checkoutCart() {
    if (cart.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
        alert("Debes iniciar sesión para finalizar la compra.");
        modal.style.display = "flex";
        showLogin();
        return;
    }

    const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

    const order = {
        id: Date.now(),
        user: currentUser.name,
        email: currentUser.email,
        items: cart,
        total: total,
        date: new Date().toLocaleString()
    };

    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push(order);

    localStorage.setItem("orders", JSON.stringify(orders));

    cart = [];
    saveAndRefresh();

   const checkoutMsg = document.getElementById("checkout-msg");

if (checkoutMsg) {
    checkoutMsg.innerHTML = `
        <strong>Compra realizada con éxito</strong><br>
        Pedido: #${order.id}<br>
        Cliente: ${order.user}<br>
        Total: $${order.total.toLocaleString()}<br>
        Fecha: ${order.date}
    `;
}

alert("Compra realizada con éxito.");

}

// Guardar en LocalStorage y refrescar UI
function saveAndRefresh() {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCounter();
    renderCart();
}

// Actualizar el número (badge) sobre el icono del carrito
function updateCartCounter() {
    const counter = document.getElementById("cart-count");
    const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
    if (counter) {
        counter.innerText = totalItems;
    }
}

// Dibujar los productos en el panel lateral
function renderCart() {
    const container = document.getElementById("cart-items");
    const totalText = document.getElementById("cart-total");

    if (!container || !totalText) return;

    container.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = "<p style='color:#777; text-align:center; padding: 20px;'>Tu carrito está vacío</p>";
    } else {
        cart.forEach((item, index) => {
            const subtotal = item.price * item.qty;
            total += subtotal;

            container.innerHTML += `
                <div class="cart-item" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; border-bottom:1px solid #222; padding-bottom:10px;">
                    <div>
                        <strong style="color:white; font-size:14px;">${item.name}</strong><br>
                        <small style="color:#aaa;">x${item.qty} - $${item.price.toLocaleString()}</small>
                    </div>
                    <div style="display:flex; align-items:center; gap:12px;">
                        <span style="color:#d4af37; font-weight:bold;">$${subtotal.toLocaleString()}</span>
                        <button onclick="removeItem(${index}, event)" style="color:#ff4d4d; border:none; background:none; cursor:pointer; font-size:18px; font-weight:bold; padding:5px;">✕</button>
                    </div>
                </div>
            `;
        });
    }

    totalText.innerText = "Total: $" + total.toLocaleString();
}

/* =========================
    INICIALIZACIÓN AL CARGAR
========================= */
document.addEventListener("DOMContentLoaded", () => {
    initializeDefaultUsers();

    updateCartCounter();
    renderCart();

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser && btn) {
        btn.innerText = currentUser.name;
        showRolePanel(currentUser);
    }
});

function addToCartWithOptions(button, name, price, event) {
    if (event) event.stopPropagation();

    const productInfo = button.closest(".product-info");
    const size = productInfo.querySelector(".product-size").value;
    const color = productInfo.querySelector(".product-color").value;

    if (!size || !color) {
        alert("Selecciona talla y color antes de agregar.");
        return;
    }

    addToCart(name + " - Talla " + size + " - Color " + color, price, event);
}


function addToCart(name, price, event) {
    if (event) {
        event.stopPropagation();
    }

    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }

    saveAndRefresh();
    
    // Feedback: abre el carrito automáticamente al agregar para mostrar el éxito
    cartPanel.style.display = "block";
}

function showSizeGuide() {
    const sizeGuideModal = document.getElementById("sizeGuideModal");

    if (sizeGuideModal) {
        sizeGuideModal.style.display = "flex";
    }
}

function closeSizeGuide() {
    const sizeGuideModal = document.getElementById("sizeGuideModal");

    if (sizeGuideModal) {
        sizeGuideModal.style.display = "none";
    }
}
