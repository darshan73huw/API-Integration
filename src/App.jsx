import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'https://dummyjson.com/recipes'
const mealFilters = ['All recipes', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert']

function Icon({ name, size = 20, fill = 'none' }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></>,
    heart: <path d="M20.8 8.7c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.8 2.3Z" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
    leaf: <><path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-6 8-16Z" /><path d="M4 21c3-5 7-8 12-11" /></>,
    chef: <><path d="M6 13a4 4 0 1 1 1.4-7.7A5 5 0 0 1 17 7a3 3 0 1 1 1 6" /><path d="M6 13h12v7H6zM9 17h6" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function RecipeCard({ recipe, isSaved, onSave, onOpen }) {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes

  return (
    <article className="recipe-card">
      <button
        className={`save-button${isSaved ? ' is-saved' : ''}`}
        type="button"
        aria-label={isSaved ? `Remove ${recipe.name} from saved recipes` : `Save ${recipe.name}`}
        aria-pressed={isSaved}
        onClick={() => onSave(recipe)}
      >
        <Icon name="heart" size={19} fill={isSaved ? 'currentColor' : 'none'} />
      </button>
      <button className="recipe-image-button" type="button" onClick={() => onOpen(recipe)}>
        <img className="recipe-image" src={recipe.image} alt={recipe.name} loading="lazy" />
        <span className="image-label">{recipe.cuisine}</span>
      </button>
      <div className="recipe-copy">
        <div className="recipe-meta">
          <span className="rating"><span aria-hidden="true">★</span> {recipe.rating.toFixed(1)}</span>
          <span>{recipe.reviewCount} reviews</span>
          <span className="meta-dot" aria-hidden="true">·</span>
          <span>{recipe.difficulty}</span>
        </div>
        <button className="recipe-title-button" type="button" onClick={() => onOpen(recipe)}>
          <h3>{recipe.name}</h3>
        </button>
        <div className="recipe-bottom">
          <span><Icon name="clock" size={16} /> {totalTime} min</span>
          <span><Icon name="chef" size={16} /> {recipe.servings} servings</span>
          <button className="open-recipe" type="button" aria-label={`View ${recipe.name}`} onClick={() => onOpen(recipe)}>
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </div>
    </article>
  )
}

function RecipeDialog({ recipe, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="recipe-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="dialog-close" type="button" aria-label="Close recipe" onClick={onClose}>
          <Icon name="close" />
        </button>
        <img className="dialog-image" src={recipe.image} alt="" />
        <div className="dialog-content">
          <p className="eyebrow">{recipe.cuisine} · {recipe.difficulty}</p>
          <h2 id="dialog-title">{recipe.name}</h2>
          <div className="dialog-stats">
            <span><Icon name="clock" size={17} /> {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min</span>
            <span><Icon name="chef" size={17} /> {recipe.servings} servings</span>
            <span className="rating"><span aria-hidden="true">★</span> {recipe.rating.toFixed(1)}</span>
          </div>
          <h3>Ingredients</h3>
          <ul className="ingredient-list">
            {recipe.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}
          </ul>
          <h3>Let’s make it</h3>
          <ol className="instruction-list">
            {recipe.instructions.map((instruction, index) => <li key={`${index}-${instruction}`}>{instruction}</li>)}
          </ol>
        </div>
      </section>
    </div>
  )
}

function App() {
  const [recipes, setRecipes] = useState([])
  const [allRecipes, setAllRecipes] = useState([])
  const [activeFilter, setActiveFilter] = useState('All recipes')
  const [searchInput, setSearchInput] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [savedRecipes, setSavedRecipes] = useState([])
  const [showSaved, setShowSaved] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadRecipes() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(`${API_URL}?limit=50`, { signal: controller.signal })
        if (!response.ok) throw new Error('We couldn’t load recipes right now. Please try again.')
        const data = await response.json()
        setAllRecipes(data.recipes)
        setRecipes(data.recipes)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Something went wrong while loading recipes.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadRecipes()
    return () => controller.abort()
  }, [])

  async function handleSearch(event) {
    event?.preventDefault()
    const query = searchInput.trim()
    setActiveSearch(query)
    setActiveFilter('All recipes')
    setShowSaved(false)
    if (!query) {
      setError('')
      setLoading(true)
      try {
        const response = await fetch(`${API_URL}?limit=50`)
        if (!response.ok) throw new Error('We couldn’t load recipes right now. Please try again.')
        const data = await response.json()
        setAllRecipes(data.recipes)
        setRecipes(data.recipes)
      } catch (requestError) {
        setError(requestError.message || 'Something went wrong while loading recipes.')
      } finally {
        setLoading(false)
      }
      return
    }

    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`)
      if (!response.ok) throw new Error('Search is unavailable right now. Please try again.')
      const data = await response.json()
      setRecipes(data.recipes)
    } catch (requestError) {
      setError(requestError.message || 'Something went wrong while searching.')
    } finally {
      setLoading(false)
    }
  }

  const savedIds = savedRecipes.map((recipe) => recipe.id)
  const filteredRecipes = useMemo(() => (showSaved ? savedRecipes : recipes).filter((recipe) => {
    const matchesMeal = activeFilter === 'All recipes'
      || recipe.mealType.some((meal) => meal.toLowerCase() === activeFilter.toLowerCase())
    return matchesMeal
  }), [activeFilter, recipes, savedRecipes, showSaved])

  function toggleSaved(recipe) {
    setSavedRecipes((current) => current.some((savedRecipe) => savedRecipe.id === recipe.id)
      ? current.filter((savedRecipe) => savedRecipe.id !== recipe.id)
      : [...current, recipe])
  }

  function showDiscover() {
    setShowSaved(false)
    setActiveFilter('All recipes')
    setActiveSearch('')
    setSearchInput('')
    setRecipes(allRecipes)
  }

  const featuredRecipe = recipes[0]

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Savor home" onClick={showDiscover}>
          <span className="brand-mark"><Icon name="leaf" size={22} /></span>
          <span>savor<span className="brand-period">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className={!showSaved ? 'nav-link active' : 'nav-link'} href="#recipes" onClick={showDiscover}>Discover</a>
          <button className={`nav-link saved-nav${showSaved ? ' active' : ''}`} type="button" onClick={() => {
            setShowSaved(true)
            setActiveFilter('All recipes')
            setActiveSearch('')
            setSearchInput('')
          }}>
            <Icon name="heart" size={17} /> Saved <span className="saved-count">{savedIds.length}</span>
          </button>
        </nav>
        <a className="header-note" href="#recipes"><span className="header-note-dot" /> Good food, good mood</a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="eyebrow-rule" /> YOUR NEXT FAVORITE MEAL</div>
            <h1>A little more<br /><span>mmm</span> in your day.</h1>
            <p>Fresh ideas for whatever’s in your fridge. Find something lovely to make.</p>
            <form className="search-form" onSubmit={handleSearch} role="search">
              <Icon name="search" size={20} />
              <input
                type="search"
                placeholder="Try “pasta” or “avocado toast”"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                aria-label="Search recipes"
              />
              <button type="submit">Find a recipe <Icon name="arrow" size={17} /></button>
            </form>
            <div className="hero-footnote"><Icon name="spark" size={17} /> A pinch of inspiration, served daily</div>
          </div>
          <div className="hero-visual">
            {featuredRecipe ? (
              <img src={featuredRecipe.image} alt={featuredRecipe.name} />
            ) : (
              <div className="hero-placeholder"><Icon name="chef" size={54} /></div>
            )}
            <div className="hero-image-wash" />
            <div className="hero-sticker"><span>made with</span><strong>♥</strong><span>good things</span></div>
            {featuredRecipe && (
              <div className="featured-caption">
                <span>THE FIRST BITE</span>
                <strong>{featuredRecipe.name}</strong>
                <span className="featured-rating">★ {featuredRecipe.rating.toFixed(1)} <i>·</i> {featuredRecipe.cuisine}</span>
              </div>
            )}
            <span className="hero-scribble" aria-hidden="true">✳</span>
          </div>
          <span className="hero-decoration decoration-one" aria-hidden="true">✳</span>
          <span className="hero-decoration decoration-two" aria-hidden="true">·</span>
        </section>

        <section className="recipe-section" id="recipes">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-rule" /> THE GOOD STUFF</p>
              <h2>{showSaved ? 'Your little recipe box' : activeSearch ? `A little taste of “${activeSearch}”` : 'What sounds good?'}</h2>
            </div>
            <p className="section-aside">{showSaved ? 'All your feel-good favorites, together.' : 'Simple things, made special.'}</p>
          </div>

          <div className="filter-row">
            <div className="filter-list" role="group" aria-label="Filter recipes by meal">
              {mealFilters.map((filter) => (
                <button
                  className={`filter-chip${activeFilter === filter ? ' selected' : ''}`}
                  key={filter}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => {
                    if (showSaved) {
                      setRecipes(allRecipes)
                      setActiveSearch('')
                      setSearchInput('')
                    }
                    setActiveFilter(filter)
                    setShowSaved(false)
                  }}
                >
                  {filter === 'All recipes' && <Icon name="spark" size={15} />}
                  {filter}
                </button>
              ))}
            </div>
            <span className="recipe-count">{loading ? 'Finding your recipes…' : `${filteredRecipes.length} recipes to love`}</span>
          </div>

          {error && (
            <div className="state-message error-message" role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => handleSearch()}>Try again</button>
            </div>
          )}
          {loading && (
            <div className="recipe-grid" aria-label="Loading recipes" aria-busy="true">
              {Array.from({ length: 6 }, (_, index) => <div className="recipe-skeleton" key={index}><div /><span /><span /></div>)}
            </div>
          )}
          {!loading && !error && filteredRecipes.length > 0 && (
            <div className="recipe-grid">
              {filteredRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  isSaved={savedIds.includes(recipe.id)}
                  onSave={toggleSaved}
                  onOpen={setSelectedRecipe}
                />
              ))}
            </div>
          )}
          {!loading && !error && filteredRecipes.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon"><Icon name={showSaved ? 'heart' : 'chef'} size={28} /></span>
              <h3>{showSaved ? 'Your recipe box is waiting' : 'Nothing on the menu just yet'}</h3>
              <p>{showSaved ? 'Tap the little heart on a recipe to keep it close.' : 'Try another search or choose a different meal.'}</p>
              {(showSaved || activeSearch) && (
                <button type="button" onClick={() => {
                  setShowSaved(false)
                  setSearchInput('')
                  setActiveSearch('')
                  setActiveFilter('All recipes')
                  if (activeSearch) handleSearch()
                }}>{showSaved ? 'Explore recipes' : 'Clear search'}</button>
              )}
            </div>
          )}
        </section>

        <section className="little-note">
          <span className="note-icon"><Icon name="spark" size={21} /></span>
          <p><strong>A note from our kitchen</strong><br />The best meals aren’t complicated. They’re the ones you can’t wait to make again.</p>
          <span className="note-flower" aria-hidden="true">✳</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><Icon name="leaf" size={19} /></span><span>savor<span className="brand-period">.</span></span></a>
        <p>Made for the love of a good meal.</p>
        <span>Recipes served fresh from DummyJSON</span>
      </footer>

      {selectedRecipe && <RecipeDialog recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />}
    </div>
  )
}

export default App
