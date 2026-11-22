// A small, pretend list shown on the home page so first-time visitors can
// see what they're about to make. It is only a picture — nothing in it can
// be clicked — so the whole thing is hidden from screen readers.

const PREVIEW_ITEMS = [
  { text: 'Rotisserie chicken', name: 'Sam', tag: 1, checked: true },
  { text: 'Frozen blueberries', name: 'Priya', tag: 5, checked: false },
  { text: 'The big pack of paper towels', name: 'Dad', tag: 3, checked: false },
  { text: 'Those little pretzel things', name: 'Noor', tag: 7, checked: false },
]

function ListPreview() {
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview-card">
        <p className="preview-title">What do you want from Costco?</p>
        <ul className="preview-rows">
          {PREVIEW_ITEMS.map((item) => (
            <li key={item.text} className="preview-row">
              <span
                className={
                  item.checked ? 'preview-check checked' : 'preview-check'
                }
              />
              <span
                className={item.checked ? 'preview-text done' : 'preview-text'}
              >
                {item.text}
              </span>
              <span
                className="item-name"
                style={{
                  background: 'var(--tag-' + item.tag + '-bg)',
                  color: 'var(--tag-' + item.tag + '-text)',
                }}
              >
                {item.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
      {/* a floating "someone just added this" bubble */}
      <div className="preview-bubble">
        <span
          className="item-name"
          style={{
            background: 'var(--tag-4-bg)',
            color: 'var(--tag-4-text)',
          }}
        >
          Grandma
        </span>
        added “Vanilla ice cream”
      </div>
    </div>
  )
}

export default ListPreview
