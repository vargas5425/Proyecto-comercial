/**
 * VibeWear - Global Logic
 * Handles Modals, Cart, Nav Scroll, and UI interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initModals();
  initCart();
  initMobileMenu();

  // If on product page, init product interactions
  if (document.querySelector('.color-btn') || document.querySelector('.size-btn')) {
    initProductOptions();
  }

  // If on editor page, init editor interactions
  if (document.querySelector('.editor-preview')) {
    initEditor();
  }

  initCatalogLinks();
});

/* --- 1. NAVBAR SCROLL --- */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/* --- 2. MOBILE MENU --- */
function initMobileMenu() {
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');
  
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      // Toggle a simple class for demonstration. 
      // Need CSS if we want a fully styled mobile slide-out.
      if (navLinks.style.display === 'flex') {
        navLinks.style.display = 'none';
      } else {
        navLinks.style.display = 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.top = '100%';
        navLinks.style.left = '0';
        navLinks.style.right = '0';
        navLinks.style.background = 'var(--bg-glass)';
        navLinks.style.padding = '1rem';
        navLinks.style.borderBottom = '1px solid var(--glass-border)';
      }
    });
  }
}

/* --- 3. MODALS (LOGIN / REGISTER) & SUPABASE AUTH --- */
function initModals() {
  const loginModal = document.getElementById('loginModal');
  const overlay = document.getElementById('overlay');
  const openLoginBtns = document.querySelectorAll('.open-login');
  const closeBtns = document.querySelectorAll('.close-modal');
  const registerSwitch = document.getElementById('registerSwitch');
  const loginTitle = document.getElementById('loginTitle');
  const loginBtnText = document.getElementById('loginBtnText');
  const authForm = document.getElementById('authForm');
  const authAlert = document.getElementById('authAlert');

  let isRegister = false;
  let currentUser = null;

  const openModal = () => {
    if (loginModal && overlay) {
      loginModal.classList.add('active');
      overlay.classList.add('active');
      if (authAlert) authAlert.style.display = 'none';
      if (authForm) authForm.reset();
    }
  };

  const closeModal = () => {
    if (loginModal && overlay) {
      loginModal.classList.remove('active');
      overlay.classList.remove('active');
    }
  };

  // Auth State Listener
  if (window.supabaseClient) {
    window.supabaseClient.auth.onAuthStateChange((event, session) => {
      currentUser = session?.user || null;
      openLoginBtns.forEach(btn => {
        if (currentUser) {
          // Changed to logout icon
          btn.innerHTML = '<i data-feather="log-out" style="color:var(--neon-green)"></i>';
          btn.title = "Cerrar sesión";
          if (typeof feather !== 'undefined') feather.replace();
        } else {
          btn.innerHTML = '<i data-feather="user"></i>';
          btn.title = "Iniciar sesión";
          if (typeof feather !== 'undefined') feather.replace();
        }
      });
    });
  }

  openLoginBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      // If already logged in, prompt logout
      if (currentUser && window.supabaseClient) {
        if (confirm("¿Deseas cerrar sesión?")) {
          await window.supabaseClient.auth.signOut();
        }
      } else {
        openModal();
      }
    });
  });

  closeBtns.forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  if (overlay) {
    overlay.addEventListener('click', () => {
      closeModal();
      if (window.closeCart) window.closeCart(); // Also close cart if open
    });
  }

  // Switch between Login / Register visually
  if (registerSwitch && loginTitle && loginBtnText) {
    registerSwitch.addEventListener('click', (e) => {
      e.preventDefault();
      isRegister = !isRegister;
      if (authAlert) authAlert.style.display = 'none';
      if (isRegister) {
        loginTitle.textContent = 'Crear Cuenta';
        loginBtnText.textContent = 'Registrarse';
        registerSwitch.innerHTML = '¿Ya tienes cuenta? <a href="#">Inicia Sesión</a>';
      } else {
        loginTitle.textContent = 'Iniciar Sesión';
        loginBtnText.textContent = 'Entrar';
        registerSwitch.innerHTML = '¿No tienes cuenta? <a href="#">Regístrate</a>';
      }
    });
  }

  // Handle Form Submit with Supabase
  if (authForm && window.supabaseClient) {
    authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = authForm.querySelector('input[type="email"]').value;
      const password = authForm.querySelector('input[type="password"]').value;
      
      const originalText = loginBtnText.textContent;
      loginBtnText.textContent = 'Cargando...';
      loginBtnText.disabled = true;
      if (authAlert) authAlert.style.display = 'none';

      let error = null;
      let data = null;

      if (isRegister) {
        const res = await window.supabaseClient.auth.signUp({ email, password });
        error = res.error;
        data = res.data;
      } else {
        const res = await window.supabaseClient.auth.signInWithPassword({ email, password });
        error = res.error;
        data = res.data;
      }

      loginBtnText.textContent = originalText;
      loginBtnText.disabled = false;

      if (error) {
        if (authAlert) {
          authAlert.textContent = error.message;
          authAlert.style.color = 'var(--neon-pink)';
          authAlert.style.borderColor = 'var(--neon-pink)';
          authAlert.style.display = 'block';
        } else {
          alert("Error: " + error.message);
        }
      } else {
        if (isRegister && !data.session) {
          if (authAlert) {
            authAlert.textContent = "Revisa tu correo para confirmar el registro.";
            authAlert.style.color = 'var(--neon-cyan)';
            authAlert.style.borderColor = 'var(--neon-cyan)';
            authAlert.style.display = 'block';
          }
        } else {
          authForm.reset();
          closeModal();
          // Alert is optional if we already update UI
        }
      }
    });
  }
}

/* --- 4. CART SIDEBAR & LOGIC --- */
function initCart() {
  const cartSidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('overlay');
  const openCartBtns = document.querySelectorAll('.cart-btn');
  const closeCartBtn = document.getElementById('closeCart');

  const openCart = () => {
    if (cartSidebar && overlay) {
      cartSidebar.classList.add('active');
      overlay.classList.add('active');
      renderCart();
    }
  };

  window.closeCart = () => {
    if (cartSidebar && overlay) {
      cartSidebar.classList.remove('active');
      overlay.classList.remove('active');
    }
  };

  openCartBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
  });

  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', closeCart);
  }

  // Add global function to add item to cart
  window.addToCart = (item) => {
    let cart = JSON.parse(localStorage.getItem('vibeCart')) || [];
    
    // Simple check if it exists
    const existingIndex = cart.findIndex(i => i.id === item.id && i.color === item.color && i.size === item.size);
    if (existingIndex > -1) {
      cart[existingIndex].qty += 1;
    } else {
      cart.push({...item, qty: 1});
    }

    localStorage.setItem('vibeCart', JSON.stringify(cart));
    updateCartCount();
    openCart(); // Show cart when item added
  };

  updateCartCount();
}

function updateCartCount() {
  const countEls = document.querySelectorAll('.cart-count');
  const cart = JSON.parse(localStorage.getItem('vibeCart')) || [];
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);

  countEls.forEach(el => {
    el.textContent = totalItems;
    el.style.display = totalItems > 0 ? 'flex' : 'none';
  });
}

function renderCart() {
  const cartItemsContainer = document.querySelector('.cart-items');
  const cartTotalEl = document.getElementById('cartTotal');
  if (!cartItemsContainer || !cartTotalEl) return;

  const cart = JSON.parse(localStorage.getItem('vibeCart')) || [];
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:2rem;">Tu carrito está vacío</p>';
    cartTotalEl.textContent = '$0 USD';
    return;
  }

  let html = '';
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;
    html += `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <div class="cart-item-meta">Talla: ${item.size} | Color: ${item.color}</div>
          <div class="cart-item-price">$${item.price} USD</div>
          <div class="qty-control">
            <button onclick="updateQty(${index}, -1)">-</button>
            <span>${item.qty}</span>
            <button onclick="updateQty(${index}, 1)">+</button>
          </div>
        </div>
      </div>
    `;
  });

  cartItemsContainer.innerHTML = html;
  cartTotalEl.textContent = '$' + total.toFixed(2) + ' USD';
}

window.updateQty = (index, change) => {
  let cart = JSON.parse(localStorage.getItem('vibeCart')) || [];
  if (cart[index]) {
    cart[index].qty += change;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    localStorage.setItem('vibeCart', JSON.stringify(cart));
    renderCart();
    updateCartCount();
  }
}

/* --- 5. PRODUCT OPTIONS --- */
function initProductOptions() {
  const colorBtns = document.querySelectorAll('.color-btn');
  const sizeBtns = document.querySelectorAll('.size-btn');
  const mainImage = document.getElementById('mainProductImage');
  const productTitleEl = document.getElementById('productDetailTitle');
  const productPriceEl = document.getElementById('productDetailPrice');

  let selectedColor = 'Black';
  let selectedSize = 'L';

  let baseImgSrc = 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
  let basePrice = 34.99;
  let baseName = 'Cyberpunk Cyber Ghost';

  // Read URL params
  const urlParams = new URLSearchParams(window.location.search);
  const passedTitle = urlParams.get('title');
  const passedPrice = urlParams.get('price');
  const passedImg = urlParams.get('img');

  if (passedTitle) {
      baseName = passedTitle;
      if (productTitleEl) productTitleEl.textContent = baseName;
  }
  if (passedPrice) {
      basePrice = parseFloat(passedPrice);
      if (productPriceEl) productPriceEl.textContent = `$${basePrice.toFixed(2)} USD`;
  }
  if (passedImg) {
      baseImgSrc = passedImg;
      if (mainImage) mainImage.src = baseImgSrc;
  }

  colorBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      colorBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      selectedColor = e.target.dataset.color || 'Black';
      // Change image based on color mock
      if(mainImage) {
        // Just mocking realistic effect by adding CSS filter hue-rotate based on color picked
        if(selectedColor === 'Pink') mainImage.style.filter = 'hue-rotate(300deg)';
        else if(selectedColor === 'Purple') mainImage.style.filter = 'hue-rotate(250deg)';
        else if(selectedColor === 'Cyan') mainImage.style.filter = 'hue-rotate(180deg)';
        else if(selectedColor === 'Green') mainImage.style.filter = 'hue-rotate(90deg)';
        else mainImage.style.filter = 'none'; // Black/Base
      }
    });
  });

  sizeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      sizeBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      selectedSize = e.target.textContent;
    });
  });

  const addToCartBtn = document.getElementById('addToCartDetail');
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      // Product Data
      const item = {
        id: 'p_' + Date.now(),
        name: baseName,
        price: basePrice,
        color: selectedColor,
        size: selectedSize,
        img: baseImgSrc
      };
      window.addToCart(item);
    });
  }
}


/* --- 6. EDITOR VIEW & SUPABASE STORAGE UPLOAD --- */
function initEditor() {
  const colorSelect = document.getElementById('editorColorSelect');
  const typeSelect = document.getElementById('editorTypeSelect');
  const previewImg = document.getElementById('editorPreviewImg');
  const uploadInput = document.getElementById('mockUpload');
  const mockDesignLayer = document.getElementById('mockDesignLayer');
  const uploadLabelText = document.getElementById('uploadLabelText');
  const addToCartEditor = document.getElementById('addToCartEditor');

  if (colorSelect && previewImg) {
    colorSelect.addEventListener('change', (e) => {
      const color = e.target.value;
      if(color === 'Pink') previewImg.style.filter = 'hue-rotate(300deg)';
      else if(color === 'Purple') previewImg.style.filter = 'hue-rotate(250deg)';
      else if(color === 'Cyan') previewImg.style.filter = 'hue-rotate(180deg)';
      else if(color === 'Green') previewImg.style.filter = 'hue-rotate(90deg)';
      else previewImg.style.filter = 'none';
    });
  }

  // Handle actual file upload to Supabase Storage
  if (uploadInput && mockDesignLayer) {
    uploadInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        // Local preview for immediate UX
        const reader = new FileReader();
        reader.onload = function(evt) {
          mockDesignLayer.src = evt.target.result;
          mockDesignLayer.style.display = 'block';
        }
        reader.readAsDataURL(file);

        // Supabase Upload
        if (window.supabaseClient) {
          try {
            if (uploadLabelText) uploadLabelText.textContent = "Subiendo...";
            
            const fileExt = file.name.split('.').pop();
            const fileName = `custom_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
            
            const { data, error } = await window.supabaseClient.storage
              .from('img')
              .upload(fileName, file, { cacheControl: '3600', upsert: false });
              
            if (error) {
              console.error('Error subiendo a Supabase:', error);
              if (uploadLabelText) uploadLabelText.textContent = "Error al subir";
            } else {
              // Get standard public URL
              const { data: publicUrlData } = window.supabaseClient.storage
                .from('img')
                .getPublicUrl(fileName);
                
              if (publicUrlData && publicUrlData.publicUrl) {
                // Update image to use real remote URL and save it as data attribute
                mockDesignLayer.src = publicUrlData.publicUrl;
                mockDesignLayer.setAttribute('data-uploaded-url', publicUrlData.publicUrl);
                if (uploadLabelText) {
                    uploadLabelText.textContent = "¡Diseño subido!";
                    uploadLabelText.style.background = 'var(--neon-green)';
                    uploadLabelText.style.color = '#000';
                    uploadLabelText.style.borderColor = 'var(--neon-green)';
                }
              }
            }
          } catch(err) {
            console.error('Excepción Supabase Storage', err);
            if (uploadLabelText) uploadLabelText.textContent = "Falló la subida";
          }
        }
      }
    });
  }

  if (addToCartEditor) {
    addToCartEditor.addEventListener('click', () => {
      let customImgUrl = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';
      
      // Si subieron foto, usamos la recien subida de supabase
      if (mockDesignLayer && mockDesignLayer.getAttribute('data-uploaded-url')) {
        customImgUrl = mockDesignLayer.getAttribute('data-uploaded-url');
      }

      let sizeEl = document.querySelector('.size-options .size-btn.active');
      let size = sizeEl ? sizeEl.textContent : 'M';

      const item = {
        id: 'custom_' + Date.now(),
        name: 'Custom Design ' + (typeSelect ? typeSelect.options[typeSelect.selectedIndex].text : 'Tee'),
        price: 45.00,
        color: colorSelect ? colorSelect.value : 'Black',
        size: size,
        img: customImgUrl
      };
      
      if (window.addToCart) {
        window.addToCart(item);
      } else {
        alert("Agregado.");
      }
    });
  }
}

/* --- 7. CATALOG NAVIGATION --- */
function initCatalogLinks() {
  const productCards = document.querySelectorAll('.product-card');
  if (productCards.length > 0) {
    productCards.forEach(card => {
      if (card.getAttribute('href') === 'producto.html') {
        card.addEventListener('click', (e) => {
          e.preventDefault();
          const imgEl = card.querySelector('img');
          const titleEl = card.querySelector('h3');
          const priceEl = card.querySelector('.product-price');
          
          if (imgEl && titleEl && priceEl) {
            const urlPrice = priceEl.textContent.replace('$', '').replace(' USD', '').trim();
            const urlTitle = encodeURIComponent(titleEl.textContent.trim());
            const urlImg = encodeURIComponent(imgEl.getAttribute('src'));
            window.location.href = `producto.html?title=${urlTitle}&price=${urlPrice}&img=${urlImg}`;
          } else {
            window.location.href = 'producto.html';
          }
        });
      }
    });
  }
}

