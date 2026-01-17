const API_BASE = 'http://localhost:3000'; // Adjust if needed
let token = localStorage.getItem('token');
let role = localStorage.getItem('role');

// Show/hide elements based on auth
function updateUI() {
  document.getElementById('loginBtn').style.display = token ? 'none' : 'inline';
  document.getElementById('registerBtn').style.display = token ? 'none' : 'inline';
  document.getElementById('profileBtn').style.display = token ? 'inline' : 'none';
  document.getElementById('logoutBtn').style.display = token ? 'inline' : 'none';
  document.getElementById('bookSection').style.display = token ? 'block' : 'none';
  document.getElementById('addBookForm').style.display = role === 'admin' ? 'block' : 'none';
  if (token) fetchBooks();
}

updateUI();

// Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      token = data.token;
      // Decode role from token (simple, not secure but for demo)
      const decoded = JSON.parse(atob(token.split('.')[1]));
      role = decoded.role;
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      
      setInterval(()=>{
        updateUI();
        window.location.reload();
      },2000)
    } else {
      alert(data.message);
    }
  } catch (err) {
    alert('Error logging in');
  }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const username = document.getElementById('regUsername').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const role     = document.getElementById('regRole').value;

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role })
    });

    const data = await response.json();

    if (response.ok) {
      alert('Registration successful! Please login.');
      // Optionally auto-login here by calling login logic
      // Or just switch to login form
      document.getElementById('registerForm').style.display = 'none';
      document.getElementById('loginForm').style.display = 'block';
    } else {
      alert(data.message || 'Registration failed');
    }
  } catch (err) {
    alert('Network error: ' + err.message);
  }
});

// Fetch books
async function fetchBooks(query = '') {
  try {
    let url;
    if (query) {
      url = `${API_BASE}/api/books/search?name=${encodeURIComponent(query)}`;
    } else {
      url = `${API_BASE}/api/books`;
    }

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || `HTTP ${res.status}`);
    }

    const books = await res.json();

    const list = document.getElementById('bookList');
    list.innerHTML = ''; // clear previous results

    books.forEach(book => {
      const li = document.createElement('li');
      li.innerHTML = `${book.name} by ${book.author} (${book.status})`;

      if (role === 'admin') {
        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.classList.add('edit');
        editBtn.onclick = () => editBook(book._id);   // ← use _id

        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.onclick = () => deleteBook(book._id);

        const uploadBtn = document.createElement('button');
        uploadBtn.textContent = 'Upload Cover';
        uploadBtn.onclick = () => uploadCover(book._id);
        
        const viewBtn = document.createElement('button');
        viewBtn.textContent = 'View';
        viewBtn.classList.add('view');
        viewBtn.onclick = () => viewBook(book._id);   // ← use _id

        

        const statusBtnAvailable = document.createElement('button');
        statusBtnAvailable.textContent = 'Set Available';
        statusBtnAvailable.style.backgroundColor = '#28a745';
        statusBtnAvailable.style.color = 'white';
        statusBtnAvailable.onclick = () => changeBookStatus(book._id, 'available');

        const statusBtnBorrowed = document.createElement('button');
        statusBtnBorrowed.textContent = 'Set Borrowed';
        statusBtnBorrowed.style.backgroundColor = '#dc3545';
        statusBtnBorrowed.style.color = 'white';
        statusBtnBorrowed.onclick = () => changeBookStatus(book._id, 'borrowed');
        
        const statusBtn = book.status ==='available'? statusBtnAvailable : statusBtnBorrowed

        li.append(statusBtn,viewBtn,uploadBtn,editBtn,delBtn);
      }

      list.appendChild(li);
    });
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

// Add book (admin)
document.getElementById('addBookForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('bookName').value;
  const author = document.getElementById('bookAuthor').value;
  try {
    const res = await fetch(`${API_BASE}/api/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, author }),
    });
    if (res.ok) fetchBooks();
    else alert('Error adding book');
  } catch (err) {
    alert('Error');
  }
});

// Search
document.getElementById('searchBtn').addEventListener('click', () => {
  const query = document.getElementById('searchInput').value;
  fetchBooks(query);
});


// =============================================
// Profile - fetch and display user information
// =============================================
async function showProfile() {
  if (!token) {
    alert('Please login first');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/auth/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || `HTTP ${response.status}`);
    }

    const user = await response.json();

    // You can show this in a modal, alert, or dedicated section
    alert(`Profile:\nUsername: ${user.username}\nEmail: ${user.email}\nRole: ${user.role}`);

    // Alternative: display in DOM (recommended)
    // Example:
    // document.getElementById('profileInfo').innerHTML = `
    //   <h3>Welcome, ${user.username}</h3>
    //   <p>Email: ${user.email}</p>
    //   <p>Role: ${user.role}</p>
    // `;

  } catch (err) {
    console.error('Profile fetch error:', err);
    alert('Could not load profile: ' + err.message);
  }
}

// Attach to profile button
document.getElementById('profileBtn').addEventListener('click', showProfile);


// =============================================
// Delete Book (admin only)
// =============================================
async function deleteBook(bookId) {
  if (!confirm('Are you sure you want to delete this book?')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/api/books/${bookId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to delete book');
    }

    alert('Book deleted successfully');
    fetchBooks();  // refresh list

  } catch (err) {
    console.error('Delete error:', err);
    alert('Error deleting book: ' + err.message);
  }
}


// =============================================
// Delete All the Book (admin only)
// =============================================

document.getElementById('deleteAllBtn').addEventListener('click', async (e)=>{
  if (role !== 'admin') {
    alert('Only admins can delete all books');
    return;
  }

  if (!confirm('Are you REALLY sure you want to delete ALL books? This cannot be undone.')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/api/books`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || `Failed (${response.status})`);
    }

    alert('All books deleted successfully');
    fetchBooks(); // refresh (should show empty list)

  } catch (err) {
    console.error('Delete all error:', err);
    alert('Error deleting all books: ' + err.message);
  }
}
)




// =============================================
// Edit Book (admin only) - simple prompt-based version
// You can replace prompts with a modal/form later
// =============================================
async function editBook(bookId) {
  const newName = prompt('Enter new book name:');
  if (!newName) return;

  const newAuthor = prompt('Enter new author:');
  if (!newAuthor) return;

  const newStatus = prompt('Enter new status (available / borrowed):', 'available');
  if (!newStatus) return;

  try {
    const response = await fetch(`${API_BASE}/api/books/${bookId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: newName.trim(),
        author: newAuthor.trim(),
        status: newStatus.trim()
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to update book');
    }

    alert('Book updated successfully');
    fetchBooks();  // refresh list

  } catch (err) {
    console.error('Update error:', err);
    alert('Error updating book: ' + err.message);
  }
}
// =============================================
// Book View By ID
// =============================================
async function viewBook(bookId) {
  try {
    const response = await fetch(`${API_BASE}/api/books/${bookId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to update book');
    }
    const book = await response.json();
    alert(`Book Details:\nUsername: ${book.name}\nEmail: ${book.author}\nRole: ${book.status}`);


  } catch (err) {
    console.error('Update error:', err);
    alert('Error updating book: ' + err.message);
  }
}


// =============================================
// File Upload - upload book cover image
// =============================================
async function uploadCover(bookId) {
  // Create input element dynamically
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';  // only images
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('coverImage', file);  // field name must match multer setup

    try {
      const response = await fetch(`${API_BASE}/api/books/${bookId}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Do NOT set Content-Type manually when using FormData
        },
        body: formData
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Upload failed');
      }

      const updatedBook = await response.json();
      alert('Cover image uploaded successfully!');
      fetchBooks();  // refresh to show new cover if you display images

    } catch (err) {
      console.error('Upload error:', err);
      alert('Error uploading file: ' + err.message);
    }
  };

  input.click();  // open file picker
}


// =============================================
// Status Changed by patch
// =============================================
async function changeBookStatus(bookId, newStatus) {
  if (!['available', 'borrowed'].includes(newStatus)) {
    alert('Invalid status');
    return;
  }

  if (!confirm(`Change status to "${newStatus}"?`)) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/api/books/${bookId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.message || `Failed (${response.status})`);
    }

    const data = await response.json();
    alert(data.message || 'Status updated!');
    
    fetchBooks(); // refresh list

  } catch (err) {
    console.error('Status change error:', err);
    alert('Could not update status: ' + err.message);
  }
}


// Toggle forms
document.getElementById('loginBtn').addEventListener('click', () => {
  if(token){
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'none';  
  }
  document.getElementById('loginForm').style.display = 'block';
  document.getElementById('registerForm').style.display = 'none';
});
document.getElementById('registerBtn').addEventListener('click', () => {
  document.getElementById('registerForm').style.display = 'block';
  document.getElementById('loginForm').style.display = 'none';
});
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  token = null;
  role = null;
  updateUI();
});
