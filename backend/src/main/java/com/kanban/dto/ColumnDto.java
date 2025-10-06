package com.kanban.dto;

import com.kanban.entity.Column;
import com.kanban.entity.Card;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * カラムDTO
 * AGENTS.mdルール遵守: Phase 2 API実装
 */
public class ColumnDto {

    public UUID id;
    public String name;
    public Integer position;
    
    @JsonProperty("board_id")
    public UUID boardId;
    
    @JsonProperty("created_at")
    public LocalDateTime createdAt;
    
    @JsonProperty("updated_at")
    public LocalDateTime updatedAt;
    
    public List<CardDto> cards;

    // デフォルトコンストラクタ
    public ColumnDto() {}

    // エンティティからDTOへの変換
    public static ColumnDto from(Column column) {
        ColumnDto dto = new ColumnDto();
        dto.id = column.id;
        dto.name = column.name;
        dto.position = column.position;
        dto.boardId = column.board.id;
        dto.createdAt = column.createdAt;
        dto.updatedAt = column.updatedAt;
        return dto;
    }

    // カード情報を含む詳細DTO
    public static ColumnDto fromWithCards(Column column) {
        ColumnDto dto = from(column);
        List<Card> cards = Card.findByColumn(column);
        dto.cards = cards.stream()
            .map(CardDto::from)
            .collect(Collectors.toList());
        return dto;
    }
}

/**
 * カラム作成リクエストDTO
 */
class CreateColumnRequest {
    public String name;
    public Integer position;
    
    @JsonProperty("board_id")
    public UUID boardId;
}

/**
 * カラム更新リクエストDTO
 */
class UpdateColumnRequest {
    public String name;
    public Integer position;
}




