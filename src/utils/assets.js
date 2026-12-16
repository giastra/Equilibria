const icones = import.meta.glob('../components/icons/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

const imagens = import.meta.glob('../components/img/*', {
  eager: true,
  query: '?url',
  import: 'default',
})

// icon('inicio-claro')
export const icon = (nome) => icones[`../components/icons/${nome}.svg`]

// img('logo.png')  ou  img('avatar-lumi.svg')
export const img = (nome) => imagens[`../components/img/${nome}`]
