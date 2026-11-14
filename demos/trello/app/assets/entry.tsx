// Browser entry point
// This file is loaded on the client to enable any client-side interactivity

console.log('✨ Trello Demo loaded')

// Handle form method overrides for PUT/DELETE
document.addEventListener('submit', (e) => {
  let form = e.target as HTMLFormElement
  let methodInput = form.querySelector('input[name="_method"]') as HTMLInputElement
  
  if (methodInput && methodInput.value) {
    e.preventDefault()
    
    let formData = new FormData(form)
    formData.delete('_method')
    
    fetch(form.action, {
      method: methodInput.value,
      body: formData,
    }).then((response) => {
      if (response.redirected) {
        window.location.href = response.url
      } else if (response.ok) {
        window.location.reload()
      }
    })
  }
})
