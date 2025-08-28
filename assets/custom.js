class ProductModal {
  constructor() {
    this.variants = null;
    this.selectedOptions = {};
    this.selectedVariantId = 0;
    this.colorOptionPosition = null;
  }

  init() {
    // Attach quick add button listeners
    document.querySelectorAll('.test_quick-add').forEach((button) => {
      button.addEventListener('click', () => {
        const productData = JSON.parse(button.dataset.json);
        this.openModal(productData);
      });
    });

    // Handle variant option selection
    document.body.addEventListener('click', (event) => {
      if (!event.target.closest("#variant-wrapper")) return;

      const optionIndex = event.target.dataset.index;

      // Handle color option (radio buttons)
      if (event.target.classList.contains(`option_${this.colorOptionPosition}`)) {
        this.selectedOptions[`option_${this.colorOptionPosition}`] = event.target.value;
        this.selectedVariantId = this.getMatchingVariantId(this.variants, this.selectedOptions);
      }
      // Handle dropdown option selection
      else if (event.target.classList.contains(`option_${optionIndex}`)) {
        this.selectedOptions[`option_${optionIndex}`] = event.target.dataset.value;
        this.selectedVariantId = this.getMatchingVariantId(this.variants, this.selectedOptions);

        // Update dropdown UI
        document.querySelector(`.select-dropdown__list.option_${optionIndex}`).classList.toggle('active');
        if (event.target.dataset.value) {
          document.querySelector(`.select-dropdown__button.option_${optionIndex} span`).innerText = event.target.dataset.value;
        }
      }
    });
  }

  openModal(productData) {
    const variantWrapper = document.querySelector(".variant-wrapper");
    variantWrapper.innerHTML = "";

    document.querySelector('.addToCart').disabled = true;
    document.querySelector('#product--image').src = productData.featured_image;
    document.querySelector('.product_title').innerText = productData.title;
    document.querySelector('.product_description').innerHTML = productData.description;
    document.querySelector("#popup").style.display = 'grid';

    // If only one variant → no need to build options
    if (productData.options.length === 1) {
      this.setVariantAvailability(productData.variants[0]);
      return;
    }

    this.renderOptionContainers(productData.options);
    this.variants = productData.variants;
    this.renderVariantOptions(productData.variants);
  }

  renderOptionContainers(options) {
    options.forEach((optionName, index) => {
      const optionId = `option_${index + 1}`;
      const existingOption = document.getElementById(optionId);
      if (existingOption) existingOption.remove();

      const optionContainer = document.createElement('div');
      optionContainer.id = optionId;
      optionContainer.classList.add(`option_${optionName}`);
      optionContainer.dataset.name = optionName;
      optionContainer.innerHTML = `<h3>${optionName}</h3>`;

      document.querySelector('.variant-wrapper').appendChild(optionContainer);
    });
  }

  renderVariantOptions(variants) {
    const optionValues = [new Set(), new Set(), new Set()];

    variants.forEach(variant => {
      if (variant.option1) optionValues[0].add(variant.option1);
      if (variant.option2) optionValues[1].add(variant.option2);
      if (variant.option3) optionValues[2].add(variant.option3);
    });

    optionValues.forEach((values, index) => this.buildOptionMarkup(values, index));
  }

  buildOptionMarkup(optionValues, index) {
    if (optionValues.size === 0) return;

    const optionContainer = document.getElementById(`option_${index + 1}`);
    let optionWrapper, dropdownWrapper;

    // Handle color options as radio buttons
    if (optionContainer.classList.contains("option_Color") || optionContainer.classList.contains("option_color")) {
      this.colorOptionPosition = index + 1;
      optionWrapper = document.createElement('div');
      optionWrapper.id = `variant_${index}`;
      optionWrapper.classList.add("variant-option_color");
    } else {
      dropdownWrapper = document.createElement('div');
      dropdownWrapper.classList.add('select-dropdown');

      optionWrapper = document.createElement('ul');
      optionWrapper.classList.add(`option_${index + 1}`, 'select-dropdown__list');
      optionWrapper.id = `variant_${index}`;

      dropdownWrapper.innerHTML = `
        <button data-index="${index + 1}" role="button" class="option_${index + 1} select-dropdown__button">
          <span>Choose your ${optionContainer.dataset.name}</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="#000000" height="20" width="20" viewBox="0 0 330.002 330.002">
            <path d="M327.001,99.751c-4.971-6.628-14.374-7.971-21-3l-140.997,105.75L24.001,96.751
            c-6.628-4.971-16.029-3.626-21,3c-4.971,6.627-3.627,16.03,3,21l150.004,112.5c2.667,2,5.833,3,
            9,3c3.166,0,6.333-1,9-3l149.996-112.5C330.628,115.781,331.972,106.379,327.001,99.751z"/>
          </svg>
        </button>`;
    }

    optionValues.forEach(value => {
      if (optionContainer.classList.contains("option_Color") || optionContainer.classList.contains("option_color")) {
        optionWrapper.innerHTML += `
          <input type="radio" name="${optionContainer.dataset.name}" id="${value}_${index}" 
                 class="option_${index + 1} variant hidden" value="${value}" />
          <label for="${value}_${index}">${value}</label>
        `;
      } else {
        const listItem = document.createElement('li');
        listItem.textContent = value;
        listItem.dataset.value = value;
        listItem.dataset.index = index + 1;
        listItem.classList.add(`option_${index + 1}`);
        optionWrapper.appendChild(listItem);
      }
    });

    if (optionContainer.classList.contains("option_Color") || optionContainer.classList.contains("option_color")) {
      const highlightIndicator = document.createElement('div');
      highlightIndicator.classList.add("glider");
      optionWrapper.appendChild(highlightIndicator);
      optionContainer.appendChild(optionWrapper);
    } else {
      dropdownWrapper.appendChild(optionWrapper);
      optionContainer.appendChild(dropdownWrapper);
    }
  }

  getMatchingVariantId(variants, selectedOptions) {
    for (let variant of variants) {
      if (
        variant.option1 === selectedOptions.option_1 &&
        variant.option2 === selectedOptions.option_2 &&
        variant.option3 === selectedOptions.option_3
      ) {
        this.setVariantAvailability(variant);
        return variant.id;
      } else if (
        variant.option1 === selectedOptions.option_1 &&
        variant.option2 === selectedOptions.option_2 &&
        !variant.option3
      ) {
        this.setVariantAvailability(variant);
        return variant.id;
      }
    }
    return null;
  }

  setVariantAvailability(variant) {
    if (variant.available) {
      document.getElementById('product-variant-id').value = variant.id;
      document.querySelector('.addToCart').disabled = false;
      document.querySelector('.error').classList.add('hidden');
    } else {
      document.querySelector('.addToCart').disabled = true;
      document.querySelector('.error').classList.remove('hidden');
    }
  }
}

// Utility
function closeProductModal() {
  document.querySelector("#popup").style.display = 'none';
}

// Init
const productModal = new ProductModal();
productModal.init();
