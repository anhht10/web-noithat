<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// {from.-.action.to}

// ===== Admin =====
// Broadcast::channel('admin.order', function ($user) {
    // return true;
// }, ['middleware' => ['jwt.auth']]);
Broadcast::channel('admin.order.update', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);

Broadcast::channel('admin.post.add', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);

// Msg
Broadcast::channel('admin.send.msg.to.client.{id}', function ($user) {
    return true;
}, ['middleware' => ['jwt.auth']]);

Broadcast::channel('admin.seen.msg.client.{id}', function ($user) {
    return true;
}, ['middleware' => ['jwt.auth']]);


Broadcast::channel('admin.notify.send.client.{id}', function ($user) {
    return true;
}, ['middleware' => ['jwt.auth']]);

// ===== Client =====

// Order
Broadcast::channel('client.order.add.admin', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);

Broadcast::channel('client.order.update.admin', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);

// Review
Broadcast::channel('client.review.prd.{id}.add.admin', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);

Broadcast::channel('client.review.prd.{id}.add.client', function ($user) {
    return true;
});

// Msg
Broadcast::channel('client.send.msg.to.admin', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);

Broadcast::channel('client.seen.msg.admin', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);

// Notify
Broadcast::channel('client.notify.send.admin', function ($user) {
    return !!$user->isAdmin;
}, ['middleware' => ['jwt.auth']]);


