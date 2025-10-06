package com.kanban.resource;

import com.kanban.dto.CardDto;
import com.kanban.entity.*;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.Operation;
import org.eclipse.microprofile.openapi.annotations.tags.Tag;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * カード管理API
 * AGENTS.mdルール遵守: Phase 2 RESTful API実装
 */
@Path("/api/cards")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Tag(name = "Card Management", description = "カード管理API")
public class CardResource {

    @GET
    @Path("/column/{columnId}")
    @Operation(summary = "カラムのカード一覧取得", description = "指定されたカラムのカード一覧を取得します")
    public Response getCardsByColumn(@PathParam("columnId") UUID columnId) {
        Column column = Column.findById(columnId);
        if (column == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Column not found\"}")
                .build();
        }

        List<Card> cards = Card.findByColumn(column);
        List<CardDto> cardDtos = cards.stream()
            .map(CardDto::from)
            .collect(Collectors.toList());

        return Response.ok(cardDtos).build();
    }

    @GET
    @Path("/board/{boardId}")
    @Operation(summary = "ボードのカード一覧取得", description = "指定されたボードの全カード一覧を取得します")
    public Response getCardsByBoard(@PathParam("boardId") UUID boardId) {
        Board board = Board.findById(boardId);
        if (board == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Board not found\"}")
                .build();
        }

        List<Card> cards = Card.findByBoard(board);
        List<CardDto> cardDtos = cards.stream()
            .map(CardDto::from)
            .collect(Collectors.toList());

        return Response.ok(cardDtos).build();
    }

    @GET
    @Path("/{id}")
    @Operation(summary = "カード詳細取得", description = "指定されたカードの詳細情報を取得します")
    public Response getCard(@PathParam("id") UUID id) {
        Card card = Card.findById(id);
        if (card == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Card not found\"}")
                .build();
        }

        CardDto cardDto = CardDto.from(card);
        return Response.ok(cardDto).build();
    }

    @POST
    @Transactional
    @Operation(summary = "カード作成", description = "新しいカードを作成します")
    public Response createCard(CreateCardRequest request) {
        // バリデーション
        if (request.title == null || request.title.trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Card title is required\"}")
                .build();
        }

        Column column = Column.findById(request.columnId);
        if (column == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Column not found\"}")
                .build();
        }

        // TODO: 実際の認証実装後は現在のユーザーを取得
        // 現在はダミーユーザーを作成
        User createdBy = createDummyUser();

        // ポジション設定（未指定の場合は最後に追加）
        Integer position = request.position;
        if (position == null) {
            Integer maxPosition = Card.getMaxPosition(column);
            position = maxPosition + 1;
        }

        // カード作成
        Card card = new Card(column, request.title.trim(), request.description, createdBy, position);
        
        if (request.priority != null) {
            card.priority = request.priority;
        }
        if (request.dueDate != null) {
            card.dueDate = request.dueDate;
        }
        if (request.assigneeId != null) {
            User assignee = User.findById(request.assigneeId);
            if (assignee != null) {
                card.assignee = assignee;
            }
        }

        card.persist();

        CardDto cardDto = CardDto.from(card);
        return Response.status(Response.Status.CREATED).entity(cardDto).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    @Operation(summary = "カード更新", description = "カードの情報を更新します")
    public Response updateCard(@PathParam("id") UUID id, UpdateCardRequest request) {
        Card card = Card.findById(id);
        if (card == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Card not found\"}")
                .build();
        }

        // バリデーション
        if (request.title == null || request.title.trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Card title is required\"}")
                .build();
        }

        // 更新
        card.title = request.title.trim();
        card.description = request.description;
        
        if (request.priority != null) {
            card.priority = request.priority;
        }
        if (request.dueDate != null) {
            card.dueDate = request.dueDate;
        }
        if (request.position != null) {
            card.position = request.position;
        }

        // 担当者更新
        if (request.assigneeId != null) {
            User assignee = User.findById(request.assigneeId);
            if (assignee != null) {
                card.assignee = assignee;
            }
        } else {
            card.assignee = null;
        }

        card.persist();

        CardDto cardDto = CardDto.from(card);
        return Response.ok(cardDto).build();
    }

    @PUT
    @Path("/{id}/move")
    @Transactional
    @Operation(summary = "カード移動", description = "カードを別のカラムまたは位置に移動します")
    public Response moveCard(@PathParam("id") UUID id, MoveCardRequest request) {
        // デバッグログ
        System.out.println("Moving card: " + id + ", request: columnId=" + request.columnId + ", position=" + request.position);
        
        Card card = Card.findById(id);
        if (card == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Card not found\"}")
                .build();
        }

        if (request.columnId == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Column ID is required\"}")
                .build();
        }

        Column newColumn = Column.findById(request.columnId);
        if (newColumn == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Column not found: " + request.columnId + "\"}")
                .build();
        }

        // カード移動
        card.moveToColumn(newColumn, request.position);
        card.persist();

        CardDto cardDto = CardDto.from(card);
        return Response.ok(cardDto).build();
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    @Operation(summary = "カード削除", description = "カードを削除します")
    public Response deleteCard(@PathParam("id") UUID id) {
        Card card = Card.findById(id);
        if (card == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Card not found\"}")
                .build();
        }

        card.delete();
        return Response.noContent().build();
    }

    // ダミーユーザー作成（認証実装まで）
    private User createDummyUser() {
        User user = User.findByEmail("dummy@example.com");
        if (user == null) {
            user = new User("dummy-google-id", "dummy@example.com", "Dummy User", null);
            user.persist();
        }
        return user;
    }

    // 内部クラス：リクエストDTO
    public static class CreateCardRequest {
        public String title;
        public String description;
        public Integer position;
        public Card.Priority priority = Card.Priority.MEDIUM;
        public java.time.LocalDate dueDate;
        public UUID columnId;
        public UUID assigneeId;
    }

    public static class UpdateCardRequest {
        public String title;
        public String description;
        public Integer position;
        public Card.Priority priority;
        public java.time.LocalDate dueDate;
        public UUID assigneeId;
    }

    public static class MoveCardRequest {
        @com.fasterxml.jackson.annotation.JsonProperty("column_id")
        public UUID columnId;
        public Integer position;
    }
}
