export class NameEntryOverlay {
  constructor({ onConfirm }) {
    this.onConfirm = onConfirm;
    this.root = document.createElement('div');
    this.root.className = 'name-overlay';
    this.root.innerHTML = `
      <div class="name-overlay__panel">
        <span class="name-overlay__badge">Новая история</span>
        <h2>Как зовут героя?</h2>
        <p>Ты пройдёшь вместе с ним путь от потери всего к первым победам, связям и бизнесу.</p>
        <input class="name-overlay__input" type="text" maxlength="18" placeholder="Например: Артём" />
        <button class="name-overlay__button" type="button">Начать путь</button>
        <span class="name-overlay__hint">Имя можно будет сохранить вместе с прогрессом.</span>
      </div>
    `;

    this.input = this.root.querySelector('.name-overlay__input');
    this.button = this.root.querySelector('.name-overlay__button');

    this.handleClick = () => {
      const value = this.input.value.trim();
      if (!value) {
        this.input.focus();
        return;
      }
      this.onConfirm?.(value);
    };

    this.handleKeydown = (event) => {
      if (event.key === 'Enter') {
        this.handleClick();
      }
    };

    this.button.addEventListener('click', this.handleClick);
    this.input.addEventListener('keydown', this.handleKeydown);
  }

  mount() {
    document.body.appendChild(this.root);
    window.setTimeout(() => this.input.focus(), 30);
  }

  destroy() {
    this.button.removeEventListener('click', this.handleClick);
    this.input.removeEventListener('keydown', this.handleKeydown);
    this.root.remove();
  }
}
