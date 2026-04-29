package com.xunbao;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.xunbao.mapper")
public class XunBaoApplication {

    public static void main(String[] args) {
        SpringApplication.run(XunBaoApplication.class, args);
    }
}
