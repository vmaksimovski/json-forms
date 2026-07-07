/** JSONForms UI schema — layout + presentation hints, separate from the data schema. */
export const uiSchema = {
  type: 'VerticalLayout',
  elements: [
    { type: 'Control', scope: '#/properties/fullName' },
    {
      type: 'Control',
      scope: '#/properties/linkedinUrl',
      options: { placeholder: 'https://www.linkedin.com/in/jane-doe' },
    },
    { type: 'Control', scope: '#/properties/connectionsTier' },
    { type: 'Control', scope: '#/properties/documents' },
    { type: 'Control', scope: '#/properties/optIn', options: { toggle: true } },
  ],
};

/** RJSF uiSchema — routes fields to our custom widgets/field. */
export const rjsfUiSchema = {
  'ui:order': ['fullName', 'linkedinUrl', 'connectionsTier', 'documents', 'optIn'],
  fullName: { 'ui:placeholder': 'Jane Doe' },
  linkedinUrl: { 'ui:placeholder': 'https://www.linkedin.com/in/jane-doe' },
  connectionsTier: { 'ui:widget': 'tierSlider' },
  documents: { 'ui:field': 'fileUpload' },
  optIn: { 'ui:widget': 'switch' },
};
