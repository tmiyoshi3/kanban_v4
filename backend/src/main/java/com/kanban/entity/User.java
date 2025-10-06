package com.kanban.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * ユーザーエンティティ
 * AGENTS.mdルール遵守: Phase 2データモデル実装
 */
@Entity
@Table(name = "users")
public class User extends PanacheEntityBase {

    @Id
    @GeneratedValue
    public UUID id;

    @jakarta.persistence.Column(name = "google_id", unique = true, nullable = false)
    public String googleId;

    @jakarta.persistence.Column(unique = true, nullable = false)
    public String email;

    @jakarta.persistence.Column(nullable = false)
    public String name;

    @jakarta.persistence.Column(name = "avatar_url")
    public String avatarUrl;

    @CreationTimestamp
    @jakarta.persistence.Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @UpdateTimestamp
    @jakarta.persistence.Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    // デフォルトコンストラクタ
    public User() {}

    // コンストラクタ
    public User(String googleId, String email, String name, String avatarUrl) {
        this.googleId = googleId;
        this.email = email;
        this.name = name;
        this.avatarUrl = avatarUrl;
    }

    // ファインダーメソッド
    public static User findByGoogleId(String googleId) {
        return find("googleId", googleId).firstResult();
    }

    public static User findByEmail(String email) {
        return find("email", email).firstResult();
    }
}
