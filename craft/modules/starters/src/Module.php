<?php
namespace modules\starters;

use Craft;
use craft\console\Application as ConsoleApplication;

use yii\base\Module as BaseModule;

/**
 * Site module for the Formie starters, which holds the `starters/seed` console command.
 */
class Module extends BaseModule
{
    // Public Methods
    // =========================================================================

    public function init(): void
    {
        Craft::setAlias('@modules/starters', __DIR__);

        if (Craft::$app instanceof ConsoleApplication) {
            $this->controllerNamespace = 'modules\\starters\\console\\controllers';
        }

        parent::init();
    }
}
