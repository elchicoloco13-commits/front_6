<?php
/**
 * Plugin Name: Astropersonality Natal Charts
 * Description: Private JWT-authenticated storage for Astropersonality birth charts.
 * Version: 1.0.0
 * Requires PHP: 7.4
 */

if (!defined('ABSPATH')) {
    exit;
}

register_activation_hook(__FILE__, 'astro_charts_activate');

function astro_charts_table_name() {
    global $wpdb;
    return $wpdb->prefix . 'astro_natal_charts';
}

function astro_charts_activate() {
    global $wpdb;

    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $table = astro_charts_table_name();
    $collate = $wpdb->get_charset_collate();
    $sql = "CREATE TABLE {$table} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        user_id bigint(20) unsigned NOT NULL,
        name varchar(80) NOT NULL,
        data_json longtext NOT NULL,
        created_at datetime NOT NULL,
        updated_at datetime NOT NULL,
        PRIMARY KEY  (id),
        KEY user_id (user_id)
    ) {$collate};";

    dbDelta($sql);
}

add_action('rest_api_init', 'astro_charts_register_routes');

function astro_charts_register_routes() {
    register_rest_route('astro/v1', '/register', array(
        'methods' => WP_REST_Server::CREATABLE,
        'callback' => 'astro_register_user',
        'permission_callback' => '__return_true',
    ));

    register_rest_route('astro/v1', '/charts', array(
        array(
            'methods' => WP_REST_Server::READABLE,
            'callback' => 'astro_charts_list',
            'permission_callback' => 'astro_charts_require_user',
        ),
        array(
            'methods' => WP_REST_Server::CREATABLE,
            'callback' => 'astro_charts_create',
            'permission_callback' => 'astro_charts_require_user',
        ),
    ));

    register_rest_route('astro/v1', '/charts/(?P<id>\d+)', array(
        array(
            'methods' => WP_REST_Server::READABLE,
            'callback' => 'astro_charts_get',
            'permission_callback' => 'astro_charts_require_user',
        ),
        array(
            'methods' => WP_REST_Server::EDITABLE,
            'callback' => 'astro_charts_update',
            'permission_callback' => 'astro_charts_require_user',
        ),
        array(
            'methods' => WP_REST_Server::DELETABLE,
            'callback' => 'astro_charts_delete',
            'permission_callback' => 'astro_charts_require_user',
        ),
    ));
}

function astro_register_user(WP_REST_Request $request) {
    if (!get_option('users_can_register')) {
        return new WP_Error(
            'astro_registration_disabled',
            __('Account registration is currently disabled.', 'astropersonality'),
            array('status' => 403)
        );
    }

    $params = $request->get_json_params();
    if (!is_array($params)) {
        return new WP_Error(
            'astro_registration_invalid_body',
            __('Provide a username, email address, and password.', 'astropersonality'),
            array('status' => 400)
        );
    }

    if (
        !isset($params['username'], $params['email'], $params['password']) ||
        !is_string($params['username']) ||
        !is_string($params['email']) ||
        !is_string($params['password'])
    ) {
        return new WP_Error(
            'astro_registration_invalid_fields',
            __('Provide a username, email address, and password.', 'astropersonality'),
            array('status' => 400)
        );
    }

    $username = trim($params['username']);
    $username_length = function_exists('mb_strlen')
        ? mb_strlen($username, 'UTF-8')
        : strlen($username);
    $email_input = trim($params['email']);
    $email = sanitize_email($email_input);
    $password = $params['password'];
    $password_length = function_exists('mb_strlen')
        ? mb_strlen($password, 'UTF-8')
        : strlen($password);

    if (
        $username_length < 3 ||
        $username_length > 60 ||
        !validate_username($username)
    ) {
        return new WP_Error(
            'astro_registration_invalid_username',
            __('Choose a valid username between 3 and 60 characters long.', 'astropersonality'),
            array('status' => 400)
        );
    }
    if ($email === '' || $email !== $email_input || !is_email($email)) {
        return new WP_Error(
            'astro_registration_invalid_email',
            __('Provide a valid email address.', 'astropersonality'),
            array('status' => 400)
        );
    }
    if ($password_length < 6) {
        return new WP_Error(
            'astro_registration_invalid_password',
            __('Your password must be at least 6 characters long.', 'astropersonality'),
            array('status' => 400)
        );
    }
    if (username_exists($username) || email_exists($email)) {
        return new WP_Error(
            'astro_registration_user_exists',
            __('That username or email address is already in use.', 'astropersonality'),
            array('status' => 409)
        );
    }

    $user_id = wp_insert_user(array(
        'user_login' => $username,
        'user_email' => $email,
        'user_pass' => $password,
        'display_name' => $username,
        'role' => 'subscriber',
    ));
    if (is_wp_error($user_id)) {
        return new WP_Error(
            'astro_registration_failed',
            $user_id->get_error_message(),
            array('status' => 400)
        );
    }

    return new WP_REST_Response(array(
        'id' => (int) $user_id,
        'username' => $username,
        'email' => $email,
    ), 201);
}

function astro_charts_require_user() {
    if (!is_user_logged_in()) {
        return new WP_Error(
            'astro_charts_auth_required',
            __('Sign in to manage natal charts.', 'astropersonality'),
            array('status' => 401)
        );
    }

    return true;
}

function astro_charts_input(WP_REST_Request $request) {
    $params = $request->get_json_params();
    if (!is_array($params)) {
        return new WP_Error(
            'astro_charts_invalid_body',
            __('A chart name and chart data are required.', 'astropersonality'),
            array('status' => 400)
        );
    }

    $name = isset($params['name']) && is_string($params['name'])
        ? sanitize_text_field($params['name'])
        : '';
    $data = isset($params['data']) && is_array($params['data']) ? $params['data'] : null;
    if (
        $name === '' ||
        strlen($name) > 80 ||
        !is_array($data) ||
        !isset($data['birth'], $data['planets']) ||
        !is_array($data['birth']) ||
        !is_array($data['planets'])
    ) {
        return new WP_Error(
            'astro_charts_invalid_chart',
            __('Provide a chart name (up to 80 characters) and chart data.', 'astropersonality'),
            array('status' => 400)
        );
    }

    $data_json = wp_json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($data_json === false || strlen($data_json) > 65535) {
        return new WP_Error(
            'astro_charts_chart_too_large',
            __('Chart data must be smaller than 64 KB.', 'astropersonality'),
            array('status' => 413)
        );
    }

    return array('name' => $name, 'data_json' => $data_json);
}

function astro_charts_response($row) {
    if (!$row) {
        return null;
    }

    return array(
        'id' => (string) $row->id,
        'name' => $row->name,
        'data' => json_decode($row->data_json, true),
        'createdAt' => $row->created_at,
        'updatedAt' => $row->updated_at,
    );
}

function astro_charts_find_for_user($chart_id, $user_id) {
    global $wpdb;
    $table = astro_charts_table_name();
    $row = $wpdb->get_row($wpdb->prepare(
        "SELECT id, user_id, name, data_json, created_at, updated_at
        FROM {$table} WHERE id = %d AND user_id = %d",
        $chart_id,
        $user_id
    ));
    if ($row === null && $wpdb->last_error !== '') {
        return new WP_Error(
            'astro_chart_read_failed',
            __('The natal chart could not be loaded.', 'astropersonality'),
            array('status' => 500)
        );
    }

    return $row;
}

function astro_charts_not_found() {
    return new WP_Error(
        'astro_chart_not_found',
        __('Natal chart not found.', 'astropersonality'),
        array('status' => 404)
    );
}

function astro_charts_list() {
    global $wpdb;
    $table = astro_charts_table_name();
    $rows = $wpdb->get_results($wpdb->prepare(
        "SELECT id, user_id, name, data_json, created_at, updated_at
        FROM {$table} WHERE user_id = %d ORDER BY updated_at DESC, id DESC",
        get_current_user_id()
    ));
    if ($rows === null && $wpdb->last_error !== '') {
        return new WP_Error(
            'astro_charts_list_failed',
            __('Your natal charts could not be loaded.', 'astropersonality'),
            array('status' => 500)
        );
    }

    return array_map('astro_charts_response', $rows);
}

function astro_charts_get(WP_REST_Request $request) {
    $row = astro_charts_find_for_user((int) $request['id'], get_current_user_id());
    if (is_wp_error($row)) {
        return $row;
    }
    if (!$row) {
        return astro_charts_not_found();
    }

    return astro_charts_response($row);
}

function astro_charts_create(WP_REST_Request $request) {
    global $wpdb;
    $input = astro_charts_input($request);
    if (is_wp_error($input)) {
        return $input;
    }

    $user_id = get_current_user_id();
    $table = astro_charts_table_name();
    $lock_name = 'astro_charts_' . substr(hash(
        'sha256',
        $wpdb->dbname . '|' . get_current_blog_id() . '|' . $user_id
    ), 0, 40);
    $lock_result = $wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 5)', $lock_name));
    if ((string) $lock_result !== '1') {
        return new WP_Error(
            'astro_charts_lock_unavailable',
            __('Chart storage is temporarily busy. Please try again.', 'astropersonality'),
            array('status' => 503)
        );
    }

    try {
        $count = (int) $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(*) FROM {$table} WHERE user_id = %d",
            $user_id
        ));
        if ($wpdb->last_error !== '') {
            return new WP_Error(
                'astro_charts_count_failed',
                __('The chart limit could not be checked. Please try again.', 'astropersonality'),
                array('status' => 500)
            );
        }
        if ($count >= 5) {
            return new WP_Error(
                'astro_chart_limit_reached',
                __('You can save up to five natal charts.', 'astropersonality'),
                array('status' => 409)
            );
        }

        $now = current_time('mysql', true);
        $inserted = $wpdb->insert(
            $table,
            array(
                'user_id' => $user_id,
                'name' => $input['name'],
                'data_json' => $input['data_json'],
                'created_at' => $now,
                'updated_at' => $now,
            ),
            array('%d', '%s', '%s', '%s', '%s')
        );
        if ($inserted === false) {
            return new WP_Error(
                'astro_chart_save_failed',
                __('The natal chart could not be saved.', 'astropersonality'),
                array('status' => 500)
            );
        }

        $row = astro_charts_find_for_user($wpdb->insert_id, $user_id);
        if (is_wp_error($row) || !$row) {
            return is_wp_error($row) ? $row : new WP_Error(
                'astro_chart_save_failed',
                __('The saved natal chart could not be loaded.', 'astropersonality'),
                array('status' => 500)
            );
        }
        return new WP_REST_Response(astro_charts_response($row), 201);
    } finally {
        $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $lock_name));
    }
}

function astro_charts_update(WP_REST_Request $request) {
    global $wpdb;
    $user_id = get_current_user_id();
    $chart_id = (int) $request['id'];
    $existing = astro_charts_find_for_user($chart_id, $user_id);
    if (is_wp_error($existing)) {
        return $existing;
    }
    if (!$existing) {
        return astro_charts_not_found();
    }

    $input = astro_charts_input($request);
    if (is_wp_error($input)) {
        return $input;
    }

    $updated = $wpdb->update(
        astro_charts_table_name(),
        array(
            'name' => $input['name'],
            'data_json' => $input['data_json'],
            'updated_at' => current_time('mysql', true),
        ),
        array('id' => $chart_id, 'user_id' => $user_id),
        array('%s', '%s', '%s'),
        array('%d', '%d')
    );
    if ($updated === false) {
        return new WP_Error(
            'astro_chart_update_failed',
            __('The natal chart could not be updated.', 'astropersonality'),
            array('status' => 500)
        );
    }

    $row = astro_charts_find_for_user($chart_id, $user_id);
    if (is_wp_error($row)) {
        return $row;
    }
    return $row ? astro_charts_response($row) : astro_charts_not_found();
}

function astro_charts_delete(WP_REST_Request $request) {
    global $wpdb;
    $user_id = get_current_user_id();
    $chart_id = (int) $request['id'];
    $existing = astro_charts_find_for_user($chart_id, $user_id);
    if (is_wp_error($existing)) {
        return $existing;
    }
    if (!$existing) {
        return astro_charts_not_found();
    }

    $deleted = $wpdb->delete(
        astro_charts_table_name(),
        array('id' => $chart_id, 'user_id' => $user_id),
        array('%d', '%d')
    );
    if ($deleted === false) {
        return new WP_Error(
            'astro_chart_delete_failed',
            __('The natal chart could not be deleted.', 'astropersonality'),
            array('status' => 500)
        );
    }

    return array('deleted' => true, 'id' => (string) $chart_id);
}
