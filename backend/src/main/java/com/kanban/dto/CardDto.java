package com.kanban.dto;

import com.kanban.entity.Card;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * カードDTO
 * AGENTS.mdルール遵守: Phase 2 API実装
 */
public class CardDto {

    public UUID id;
    public String title;
    public String description;
    public Integer position;
    public Card.Priority priority;
    
    @JsonProperty("due_date")
    public LocalDate dueDate;
    
    @JsonProperty("column_id")
    public UUID columnId;
    
    @JsonProperty("assignee_id")
    public UUID assigneeId;
    
    @JsonProperty("assignee_name")
    public String assigneeName;
    
    @JsonProperty("created_by_id")
    public UUID createdById;
    
    @JsonProperty("created_by_name")
    public String createdByName;
    
    @JsonProperty("created_at")
    public LocalDateTime createdAt;
    
    @JsonProperty("updated_at")
    public LocalDateTime updatedAt;

    // デフォルトコンストラクタ
    public CardDto() {}

    // エンティティからDTOへの変換
    public static CardDto from(Card card) {
        CardDto dto = new CardDto();
        dto.id = card.id;
        dto.title = card.title;
        dto.description = card.description;
        dto.position = card.position;
        dto.priority = card.priority;
        dto.dueDate = card.dueDate;
        dto.columnId = card.column.id;
        dto.createdById = card.createdBy.id;
        dto.createdByName = card.createdBy.name;
        dto.createdAt = card.createdAt;
        dto.updatedAt = card.updatedAt;
        
        // 担当者情報
        if (card.assignee != null) {
            dto.assigneeId = card.assignee.id;
            dto.assigneeName = card.assignee.name;
        }
        
        return dto;
    }
}

/**
 * カード作成リクエストDTO
 */
class CreateCardRequest {
    public String title;
    public String description;
    public Integer position;
    public Card.Priority priority = Card.Priority.MEDIUM;
    
    @JsonProperty("due_date")
    public LocalDate dueDate;
    
    @JsonProperty("column_id")
    public UUID columnId;
    
    @JsonProperty("assignee_id")
    public UUID assigneeId;
}

/**
 * カード更新リクエストDTO
 */
class UpdateCardRequest {
    public String title;
    public String description;
    public Integer position;
    public Card.Priority priority;
    
    @JsonProperty("due_date")
    public LocalDate dueDate;
    
    @JsonProperty("assignee_id")
    public UUID assigneeId;
}

/**
 * カード移動リクエストDTO
 */
class MoveCardRequest {
    @JsonProperty("column_id")
    public UUID columnId;
    
    public Integer position;
}




