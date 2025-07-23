
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg text-white ${
    type === 'success' ? 'bg-green-500' : 'bg-red-500'
  }`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function showLoading() {
  const spinner = document.getElementById('global-spinner');
  if (spinner) spinner.classList.remove('hidden');
}

function hideLoading() {
  const spinner = document.getElementById('global-spinner');
  if (spinner) spinner.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.show-password').forEach(button => {
    button.addEventListener('click', async function() {
      const row = this.closest('tr');
      const passwordId = row.dataset.id;
      const passwordSpan = row.querySelector('.password-value');
      const icon = this.querySelector('i');

      try {
        if (passwordSpan.textContent === '••••••••') {
          showLoading();
          const response = await fetch(`/get-password/${passwordId}`);
          const data = await response.json();
          
          if (data.password) {
            passwordSpan.textContent = data.password;
            icon.classList.replace('fa-eye', 'fa-eye-slash');
          }
        } else {
          passwordSpan.textContent = '••••••••';
          icon.classList.replace('fa-eye-slash', 'fa-eye');
        }
      } catch (error) {
        showToast('Error accessing password', 'error');
      } finally {
        hideLoading();
      }
    });
  });

  document.querySelectorAll('.copy-password').forEach(button => {
    button.addEventListener('click', async function() {
      const row = this.closest('tr');
      const passwordId = row.dataset.id;
      const passwordSpan = row.querySelector('.password-value');

      try {
        showLoading();
        let password;
        
        if (passwordSpan.textContent === '••••••••') {
          const response = await fetch(`/get-password/${passwordId}`);
          const data = await response.json();
          password = data.password;
        } else {
          password = passwordSpan.textContent;
        }

        await navigator.clipboard.writeText(password);
        showToast('Mot de passe copié!');
      } catch (error) {
        showToast('Échec de la copie', 'error');
      } finally {
        hideLoading();
      }
    });
  });

  document.querySelectorAll('.delete-password').forEach(button => {
    button.addEventListener('click', async function() {
      const row = this.closest('tr');
      const passwordId = row.dataset.id;

      if (!confirm('Supprimer ce mot de passe?')) return;

      try {
        showLoading();
        const response = await fetch(`/passwords/${passwordId}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          row.style.opacity = '0';
          setTimeout(() => {
            row.remove();
            if (!document.querySelector('.password-entry')) {
              location.reload();
            }
          }, 300);
          showToast('Mot de passe supprimé!');
        }
      } catch (error) {
        showToast('Suppression échouée', 'error');
      } finally {
        hideLoading();
      }
    });
  });

  document.querySelectorAll('.edit-password').forEach(button => {
    button.addEventListener('click', async function() {
      const row = this.closest('tr');
      const id = row.dataset.id;
      const website = row.dataset.website;
      const username = row.dataset.username;

      try {
        showLoading();
        const response = await fetch(`/get-password/${id}`);
        const data = await response.json();

row.innerHTML = `
  <td class="px-6 py-4 whitespace-nowrap">
    <input type="text" id="edit-website" value="${website}" 
           class="w-full px-2 py-1 bg-white/10 border border-white/20 text-white rounded">
  </td>
  <td class="px-6 py-4 whitespace-nowrap">
    <input type="text" id="edit-username" value="${username}" 
           class="w-full px-2 py-1 bg-white/10 border border-white/20 text-white rounded">
  </td>
  <td class="px-6 py-4 whitespace-nowrap">
    <div class="flex items-center">
      <input type="password" id="edit-password" value="${data.password}"
             class="w-full px-2 py-1 bg-white/10 border border-white/20 text-white rounded">
      <button type="button" class="toggle-edit-password ml-2 text-gray-300 hover:text-white">
        <i class="far fa-eye"></i>
      </button>
    </div>
  </td>
  <td class="px-6 py-4 whitespace-nowrap">
    <button class="save-edit px-3 py-1 bg-green-500/20 text-white rounded mr-2">
      Sauvegarder
    </button>
    <button class="cancel-edit px-3 py-1 bg-red-500/20 text-white rounded">
      Annuler
    </button>
  </td>
`;


const toggleEditPasswordBtn = row.querySelector('.toggle-edit-password');
const editPasswordInput = row.querySelector('#edit-password');
const editEyeIcon = toggleEditPasswordBtn.querySelector('i');

toggleEditPasswordBtn.addEventListener('click', () => {
  if (editPasswordInput.type === "password") {
    editPasswordInput.type = "text";
    editEyeIcon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    editPasswordInput.type = "password";
    editEyeIcon.classList.replace('fa-eye-slash', 'fa-eye');
  }
});

        row.querySelector('.save-edit').addEventListener('click', async () => {
          try {
            const updatedData = {
              website: document.getElementById('edit-website').value,
              username: document.getElementById('edit-username').value,
              password: document.getElementById('edit-password').value
            };

            const response = await fetch(`/passwords/${id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatedData)
            });

            if (response.ok) {
              location.reload();
            }
          } catch (error) {
            showToast('Save failed', 'error');
          }
        });

        row.querySelector('.cancel-edit').addEventListener('click', () => {
          location.reload();
        });

      } catch (error) {
        showToast('Edit failed', 'error');
      } finally {
        hideLoading();
      }
    });
  });
});