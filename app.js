document.addEventListener('DOMContentLoaded', function() {
    
    const currentPage = window.location.pathname.includes('private.html') ? 'private' : 'login';
    
    if (currentPage === 'login') {
        handleLoginPage();
    } else {
        handlePrivatePage();
    }
    
    function handleLoginPage() {

        const isLogged = localStorage.getItem('logged');
        if (isLogged === 'true') {
            window.location.href = 'private.html';
            return;
        }
        
        const loginForm = document.getElementById('loginForm');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        const errorMessage = document.getElementById('errorMessage');
        

        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            

            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();
            

            errorMessage.textContent = '';
            
            if (username === 'admin' && password === '123456') {
                localStorage.setItem('logged', 'true');
                window.location.href = 'private.html';
            } else {
                errorMessage.textContent = 'Usuario o contraseña incorrectos';
                usernameInput.value = '';
                passwordInput.value = '';
            }
        });
    }

    function handlePrivatePage() {
        const isLogged = localStorage.getItem('logged');
        if (isLogged !== 'true') {
            window.location.href = 'index.html';
            return;
        }
        if (!localStorage.getItem('cart')) {
            localStorage.setItem('cart', JSON.stringify([]));
        }
        
        const logoutBtn = document.getElementById('logoutBtn');
        const cartCounter = document.getElementById('cartCounter');
        const loadingDiv = document.getElementById('loading');
        const productsContainer = document.getElementById('productsContainer');
        
        updateCartCounter();
        
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('logged');
            window.location.href = 'index.html';
        });

        loadProductsFromAPI();

        function updateCartCounter() {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            cartCounter.textContent = cart.length;
        }
        
        async function loadProductsFromAPI() {
            try {
                const response = await fetch('https://fakestoreapi.com/products');
                const products = await response.json();
                
                loadingDiv.style.display = 'none';
                displayProducts(products);
            } catch (error) {
                console.error('Error:', error);
                loadingDiv.innerHTML = 'Error al cargar productos';
            }
        }
        
        function displayProducts(products) {
            productsContainer.innerHTML = '';
            
            products.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card';
                
                productCard.innerHTML = `
                    <img src="${product.image}" alt="${product.title}" class="product-image">
                    <h3>${product.title.substring(0, 50)}...</h3>
                    <p>Categoría: ${product.category}</p>
                    <p><strong>$${product.price}</strong></p>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id}, '${product.title}', ${product.price}, '${product.image}', '${product.category}')">
                        Agregar al carrito
                    </button>
                `;
                
                productsContainer.appendChild(productCard);
            });
        }
        
        window.addToCart = function(id, title, price, image, category) {
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            
            const existingProduct = cart.find(item => item.id === id);
            
            if (existingProduct) {
                existingProduct.quantity += 1;
            } else {
                cart.push({
                    id: id,
                    title: title,
                    price: price,
                    image: image,
                    category: category,
                    quantity: 1
                });
            }

            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCounter();
            
            const button = event.target;
            const originalText = button.textContent;
            button.textContent = '¡Agregado!';
            button.disabled = true;
            
            setTimeout(() => {
                button.textContent = originalText;
                button.disabled = false;
            }, 1000);
        };
    }
});