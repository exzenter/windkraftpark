import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import Edit from './edit';
import Save from './save';
import json from './block.json';

registerBlockType(json.name, {
    edit: Edit,
    save: Save,
});
