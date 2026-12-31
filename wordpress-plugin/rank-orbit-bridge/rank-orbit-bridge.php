<?php
/**
 * Plugin Name: Rank Orbit Bridge
 * Description: Capability-checked REST routes for Orbit Rank to read and update Rank Math fields.
 * Version: 1.0.0
 * Author: Orbit Rank
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('rest_api_init', function () {
    register_rest_route('rank-orbit/v1', '/version', [
        'methods' => 'GET',
        'permission_callback' => function () {
            return current_user_can('edit_posts');
        },
        'callback' => function () {
            return ['version' => '1.0.0'];
        },
    ]);

    register_rest_route('rank-orbit/v1', '/pages', [
        'methods' => 'GET',
        'permission_callback' => function () {
            return current_user_can('edit_posts');
        },
        'callback' => 'rank_orbit_list_pages',
    ]);

    register_rest_route('rank-orbit/v1', '/pages', [
        'methods' => 'POST',
        'permission_callback' => function () {
            return current_user_can('edit_posts');
        },
        'callback' => 'rank_orbit_write_page',
    ]);
});

function rank_orbit_meta_keys() {
    return [
        'title' => 'rank_math_title',
        'description' => 'rank_math_description',
        'focusKeyword' => 'rank_math_focus_keyword',
        'canonical' => 'rank_math_canonical_url',
        'robots' => 'rank_math_robots',
    ];
}

function rank_orbit_collect_page($post) {
    $html = $post->post_content;
    preg_match_all('/<h([1-6])[^>]*>(.*?)<\/h\1>/is', $html, $headingMatches, PREG_SET_ORDER);
    $headings = [];
    foreach ($headingMatches as $match) {
        $headings[] = ['level' => intval($match[1]), 'text' => wp_strip_all_tags($match[2])];
    }
    preg_match_all('/<img[^>]+>/i', $html, $imageMatches);
    $images = [];
    foreach ($imageMatches[0] as $tag) {
        preg_match('/src=["\']([^"\']+)/i', $tag, $src);
        preg_match('/alt=["\']([^"\']*)/i', $tag, $alt);
        $images[] = ['src' => $src[1] ?? '', 'alt' => $alt[1] ?? null];
    }
    preg_match_all('/<a[^>]+href=["\']([^"\']+)["\'][^>]*>/i', $html, $linkMatches);
    $home = wp_parse_url(home_url(), PHP_URL_HOST);
    $links = [];
    foreach ($linkMatches[1] as $href) {
        $host = wp_parse_url($href, PHP_URL_HOST);
        $links[] = ['href' => $href, 'internal' => !$host || $host === $home];
    }
    $schema = [];
    foreach (get_post_meta($post->ID) as $key => $values) {
        if (strpos($key, 'rank_math_schema_') === 0) {
            $schema[$key] = maybe_unserialize($values[0]);
        }
    }
    $robots = get_post_meta($post->ID, 'rank_math_robots', true);
    if (is_array($robots)) {
        $robots = implode(',', $robots);
    }
    $text = wp_strip_all_tags($html);
    return [
        'wpId' => $post->ID,
        'type' => $post->post_type,
        'url' => get_permalink($post),
        'title' => get_the_title($post),
        'contentHtml' => $html,
        'rankMathTitle' => get_post_meta($post->ID, 'rank_math_title', true),
        'rankMathDescription' => get_post_meta($post->ID, 'rank_math_description', true),
        'focusKeyword' => get_post_meta($post->ID, 'rank_math_focus_keyword', true),
        'canonical' => get_post_meta($post->ID, 'rank_math_canonical_url', true),
        'robots' => $robots,
        'schema' => $schema,
        'headings' => $headings,
        'images' => $images,
        'links' => $links,
        'affiliateDisclosure' => (bool) preg_match('/affiliate|commission|sponsored/i', $text),
        'wordCount' => str_word_count($text),
    ];
}

function rank_orbit_list_pages() {
    $posts = get_posts([
        'post_type' => ['post', 'page'],
        'post_status' => 'publish',
        'numberposts' => 500,
    ]);
    $pages = [];
    foreach ($posts as $post) {
        $pages[] = rank_orbit_collect_page($post);
    }
    return ['pages' => $pages];
}

function rank_orbit_write_page($request) {
    $params = $request->get_json_params();
    $postId = intval($params['wpId'] ?? 0);
    $field = sanitize_text_field($params['field'] ?? '');
    $value = wp_kses_post($params['value'] ?? '');
    $map = rank_orbit_meta_keys();
    if (!$postId || !isset($map[$field])) {
        return new WP_Error('invalid', 'Unknown field', ['status' => 400]);
    }
    if (!current_user_can('edit_post', $postId)) {
        return new WP_Error('forbidden', 'Cannot edit this post', ['status' => 403]);
    }
    if ($field === 'robots') {
        update_post_meta($postId, $map[$field], array_filter(array_map('trim', explode(',', $value))));
    } else {
        update_post_meta($postId, $map[$field], $value);
    }
    return ['ok' => true, 'page' => rank_orbit_collect_page(get_post($postId))];
}
