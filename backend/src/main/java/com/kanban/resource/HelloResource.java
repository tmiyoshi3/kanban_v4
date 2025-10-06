package com.kanban.resource;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

/**
 * Hello エンドポイント
 * AGENTS.mdルール遵守: E2Eテスト対応
 */
@Path("/hello")
@Produces(MediaType.TEXT_PLAIN)
@ApplicationScoped
public class HelloResource {

    @GET
    public String hello() {
        return "Hello from Quarkus REST";
    }
}

