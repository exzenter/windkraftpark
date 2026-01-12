<?php
/**
 * Plugin Name: Wind Turbine Block
 * Description: A Gutenberg container block with an animated wind turbine farm background.
 * Version: 1.0.0
 * Author: Exzenter
 */

function wind_turbine_block_init() {
    register_block_type( __DIR__ . '/build' );
}
add_action( 'init', 'wind_turbine_block_init' );
