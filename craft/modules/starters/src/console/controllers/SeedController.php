<?php
namespace modules\starters\console\controllers;

use Craft;
use craft\console\Controller;
use craft\helpers\Console;
use craft\helpers\Db;

use yii\console\ExitCode;

use RuntimeException;

use verbb\formie\base\FixedParentField;
use verbb\formie\elements\Form;
use verbb\formie\elements\Submission;
use verbb\formie\fields\Address;
use verbb\formie\fields\Agree;
use verbb\formie\fields\Checkboxes;
use verbb\formie\fields\Date;
use verbb\formie\fields\Dropdown;
use verbb\formie\fields\Email;
use verbb\formie\fields\MultiLineText;
use verbb\formie\fields\Name;
use verbb\formie\fields\Phone;
use verbb\formie\fields\Radio;
use verbb\formie\fields\Repeater;
use verbb\formie\fields\Signature;
use verbb\formie\fields\SingleLineText;
use verbb\formie\models\FieldLayout;

/**
 * Builds the starters' three forms (`singlePage`, `multiPage` and `advanced`) through Formie's own
 * element and field layout handling.
 *
 * Formie keeps forms in the database rather than project config, so a fresh install needs this
 * command. Forms that already exist are left alone, so it's safe to run again. `--content` resets
 * what visitors can change, which is only their submissions, and leaves the forms and accounts as
 * they are, so a hosted copy can run it on a schedule.
 *
 *     ddev craft starters/seed
 *     ddev craft starters/seed --content
 */
class SeedController extends Controller
{
    // Constants
    // =========================================================================

    // The Advanced form's "Service Type Detail" field only shows for some service types. Conditions
    // point at fields by reference, so the field it watches keeps a fixed one.
    private const SERVICE_TYPES_REFERENCE = 'efbdfc1a-a716-4d65-977c-ac194048f8a3';


    // Properties
    // =========================================================================

    public $defaultAction = 'index';

    /** Delete every submission, keeping the forms. */
    public bool $content = false;


    // Public Methods
    // =========================================================================

    public function options($actionID): array
    {
        return [...parent::options($actionID), 'content'];
    }

    public function actionIndex(): int
    {
        if ($this->content) {
            $this->_deleteSubmissions();

            return ExitCode::OK;
        }

        foreach ($this->_forms() as $config) {
            $this->_ensureForm($config);
        }

        $this->stdout("\nDone. Open " . rtrim((string)Craft::$app->getSites()->getPrimarySite()->getBaseUrl(), '/') . "/\n", Console::FG_GREEN);

        return ExitCode::OK;
    }


    // Private Methods
    // =========================================================================

    private function _ensureForm(array $config): void
    {
        if (Form::find()->handle($config['handle'])->status(null)->exists()) {
            $this->stdout("The {$config['title']} form already exists.\n");

            return;
        }

        $form = new Form([
            'title' => $config['title'],
            'handle' => $config['handle'],
        ]);

        $form->settings->setAttributes($config['settings'], false);
        $form->setFormLayout(new FieldLayout(['pages' => $config['pages']]));

        if (!Craft::$app->getElements()->saveElement($form)) {
            throw new RuntimeException("Couldn’t save the {$config['title']} form: " . json_encode($form->getErrors()));
        }

        $this->stdout("Created the {$config['title']} form.\n");
    }

    /**
     * Permanently deletes every submission, including spam, incomplete and trashed ones, so nothing a
     * visitor typed is kept until Craft's garbage collection gets to it.
     */
    private function _deleteSubmissions(): void
    {
        $elements = Craft::$app->getElements();
        $query = Submission::find()
            ->status(null)
            ->isSpam(null)
            ->isIncomplete(null)
            ->trashed(null);

        $count = 0;

        foreach (Db::each($query) as $submission) {
            if (!$elements->deleteElement($submission, true)) {
                throw new RuntimeException("Couldn’t delete submission #$submission->id.");
            }

            $count++;
        }

        $this->stdout("Deleted $count submissions.\n", Console::FG_GREEN);
    }

    /**
     * Builds the rows for a field with fixed subfields, such as Name or Address, from Formie's own
     * defaults for that field, then applies each subfield's changes by handle. A field saved without
     * rows has no subfields at all.
     */
    private function _subFieldRows(FixedParentField $field, array $changes = []): array
    {
        $rows = $field->getSubFields();

        foreach ($rows as &$row) {
            foreach ($row['fields'] as &$subField) {
                $subField = array_merge($subField, $changes[$subField['handle']] ?? []);
            }
        }

        return $rows;
    }

    private function _nameRows(array $changes = []): array
    {
        return $this->_subFieldRows(new Name(['useMultipleFields' => true]), array_replace_recursive([
            'firstName' => ['required' => true],
            'lastName' => ['required' => true],
        ], $changes));
    }

    private function _forms(): array
    {
        return [
            [
                'title' => 'Single Page',
                'handle' => 'singlePage',
                'settings' => [
                    'submitMethod' => 'ajax',
                    'loadingIndicator' => 'spinner',
                ],
                'pages' => [
                    [
                        'label' => 'Page 1',
                        'rows' => [
                            ['fields' => [[
                                'type' => Name::class,
                                'handle' => 'yourName',
                                'label' => 'Your Name',
                                'instructions' => 'Please enter your full name.',
                                'useMultipleFields' => true,
                                'rows' => $this->_nameRows([
                                    'firstName' => ['placeholder' => 'e.g. Peter'],
                                    'lastName' => ['placeholder' => 'e.g. Sherman'],
                                ]),
                            ]]],
                            ['fields' => [[
                                'type' => Email::class,
                                'handle' => 'emailAddress',
                                'label' => 'Email Address',
                                'instructions' => 'Please enter your email so we can get in touch.',
                                'required' => true,
                                'placeholder' => 'e.g. psherman@wallaby.com',
                            ]]],
                            ['fields' => [[
                                'type' => MultiLineText::class,
                                'handle' => 'message',
                                'label' => 'Message',
                                'instructions' => 'Please enter your comments.',
                                'required' => true,
                                'placeholder' => 'e.g. The reason for my enquiry is...',
                            ]]],
                        ],
                    ],
                ],
            ],
            [
                'title' => 'Multi Page',
                'handle' => 'multiPage',
                'settings' => [
                    'displayFormTitle' => true,
                    'displayCurrentPageTitle' => true,
                    'displayPageTabs' => true,
                    'displayPageProgress' => true,
                    'submitMethod' => 'ajax',
                    'loadingIndicator' => 'spinner',
                ],
                'pages' => [
                    [
                        'label' => 'Your details',
                        'settings' => ['submitButtonLabel' => 'Next'],
                        'rows' => [
                            ['fields' => [[
                                'type' => Name::class,
                                'handle' => 'name1',
                                'label' => 'Name',
                                'instructions' => 'Tell us who we should contact about this enquiry.',
                                'useMultipleFields' => true,
                                'rows' => $this->_nameRows(),
                            ]]],
                            ['fields' => [[
                                'type' => Email::class,
                                'handle' => 'email',
                                'label' => 'Email',
                                'instructions' => 'We’ll use this to reply with next steps or questions.',
                                'required' => true,
                            ]]],
                            ['fields' => [[
                                'type' => SingleLineText::class,
                                'handle' => 'company',
                                'label' => 'Company',
                                'instructions' => 'Company or organisation name, if relevant.',
                            ]]],
                        ],
                    ],
                    [
                        'label' => 'Project details',
                        'settings' => ['submitButtonLabel' => 'Next', 'showBackButton' => true],
                        'rows' => [
                            ['fields' => [[
                                'type' => Dropdown::class,
                                'handle' => 'projectType',
                                'label' => 'Project Type',
                                'instructions' => 'Choose the option that best matches the work you need.',
                                'required' => true,
                                'options' => $this->_options([
                                    'Website redesign',
                                    'New website build',
                                    'E-commerce',
                                    'Campaign or landing page',
                                    'Ongoing support',
                                    'Something else',
                                ], 'Select an option'),
                            ]]],
                            ['fields' => [[
                                'type' => Radio::class,
                                'handle' => 'budget',
                                'label' => 'Budget',
                                'required' => true,
                                'options' => $this->_options(['$1k-$5k', '$5k-$10k', '$10k-$25k', '$25k+']),
                            ]]],
                            ['fields' => [[
                                'type' => MultiLineText::class,
                                'handle' => 'projectSummary',
                                'label' => 'Project Summary',
                                'instructions' => 'A short overview of what you’re trying to achieve.',
                                'required' => true,
                                'limit' => true,
                                'max' => 200,
                            ]]],
                        ],
                    ],
                    [
                        'label' => 'Final details',
                        'settings' => ['showBackButton' => true],
                        'rows' => [
                            ['fields' => [[
                                'type' => Agree::class,
                                'handle' => 'consent',
                                'label' => 'Consent',
                                'instructions' => 'You must confirm before submitting.',
                                'description' => 'I understand this demo form stores my submission for review.',
                            ]]],
                        ],
                    ],
                ],
            ],
            [
                'title' => 'Advanced',
                'handle' => 'advanced',
                'settings' => [
                    'displayPageTabs' => true,
                    'displayPageProgress' => true,
                    'progressPosition' => 'start',
                    'submitMethod' => 'ajax',
                    'loadingIndicator' => 'spinner',
                ],
                'pages' => [
                    [
                        'label' => 'Contact details',
                        'rows' => [
                            ['fields' => [[
                                'type' => Name::class,
                                'handle' => 'name',
                                'label' => 'Name',
                                'instructions' => 'Who should we contact about this request?',
                                'useMultipleFields' => true,
                                'rows' => $this->_nameRows(),
                            ]]],
                            ['fields' => [[
                                'type' => Phone::class,
                                'handle' => 'phone',
                                'label' => 'Phone',
                                'instructions' => 'Best number for scheduling or follow-up.',
                                'countryDefaultValue' => 'US',
                            ]]],
                        ],
                    ],
                    [
                        'label' => 'Service details',
                        'settings' => ['showBackButton' => true],
                        'rows' => [
                            ['fields' => [[
                                'type' => Date::class,
                                'handle' => 'serviceDate',
                                'label' => 'Service Date',
                                'instructions' => 'Preferred booking or visit date.',
                                'displayType' => 'datePicker',
                                'minDateOption' => 'today',
                                'minDateOffsetNumber' => 2,
                                'availableDaysOfWeek' => [1, 2, 3, 4, 5],
                                'rows' => $this->_subFieldRows(new Date(['displayType' => 'datePicker']), [
                                    'date' => ['required' => true],
                                    'time' => ['enabled' => false],
                                ]),
                            ]]],
                            ['fields' => [[
                                'type' => Address::class,
                                'handle' => 'serviceAddress',
                                'label' => 'Service Address',
                                'instructions' => 'Where should the service take place?',
                                'rows' => $this->_subFieldRows(new Address(), [
                                    'address1' => ['required' => true],
                                    'address2' => ['enabled' => false],
                                    'address3' => ['enabled' => false],
                                    'city' => ['required' => true],
                                    'zip' => ['required' => true],
                                    'country' => ['required' => true],
                                ]),
                            ]]],
                            ['fields' => [[
                                'type' => Checkboxes::class,
                                'handle' => 'serviceTypes',
                                'label' => 'Service Types',
                                'reference' => self::SERVICE_TYPES_REFERENCE,
                                'instructions' => 'Select all services that apply.',
                                'required' => true,
                                'toggleCheckbox' => 'top',
                                'toggleCheckboxLabel' => 'All',
                                'options' => $this->_options(['Inspection', 'Installation', 'Repair', 'Follow-up']),
                            ]]],
                            ['fields' => [[
                                'type' => SingleLineText::class,
                                'handle' => 'serviceTypeDetail',
                                'label' => 'Service Type Detail',
                                'instructions' => 'Provide some further detail about the service.',
                                'enableConditions' => true,
                                'conditions' => [
                                    'version' => 1,
                                    'showRule' => 'show',
                                    'conditionRule' => 'any',
                                    'conditions' => [
                                        ['field' => '{field:' . self::SERVICE_TYPES_REFERENCE . '}', 'condition' => '=', 'value' => 'Repair'],
                                        ['field' => '{field:' . self::SERVICE_TYPES_REFERENCE . '}', 'condition' => '=', 'value' => 'Follow-up'],
                                    ],
                                ],
                            ]]],
                        ],
                    ],
                    [
                        'label' => 'Extra detail',
                        'settings' => ['showBackButton' => true],
                        'rows' => [
                            ['fields' => [[
                                'type' => Repeater::class,
                                'handle' => 'serviceItems',
                                'label' => 'Service Items',
                                'instructions' => 'Add one or more items that need attention.',
                                'rows' => [
                                    ['fields' => [
                                        [
                                            'type' => Dropdown::class,
                                            'handle' => 'itemType',
                                            'label' => 'Item Type',
                                            'options' => $this->_options(['Inspection', 'Repair', 'Installation', 'Other'], 'Select an option'),
                                        ],
                                        [
                                            'type' => SingleLineText::class,
                                            'handle' => 'itemNotes',
                                            'label' => 'Item Notes',
                                        ],
                                    ]],
                                ],
                            ]]],
                        ],
                    ],
                    [
                        'label' => 'Approval',
                        'settings' => ['showBackButton' => true],
                        'rows' => [
                            ['fields' => [[
                                'type' => Signature::class,
                                'handle' => 'signature',
                                'label' => 'Signature',
                                'instructions' => 'Sign to confirm the request details are correct.',
                                'required' => true,
                            ]]],
                        ],
                    ],
                ],
            ],
        ];
    }

    /**
     * Options whose values match their labels, optionally led by an empty placeholder option that's
     * selected by default, as Formie's dropdowns use.
     */
    private function _options(array $labels, ?string $placeholder = null): array
    {
        $options = array_map(fn(string $label) => ['label' => $label, 'value' => $label], $labels);

        if ($placeholder !== null) {
            array_unshift($options, ['label' => $placeholder, 'value' => '', 'default' => true]);
        }

        return $options;
    }
}
