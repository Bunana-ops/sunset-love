package com.xiyangmei;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.xiyangmei.mapper")
public class SunsetLoveApplication {
    public static void main(String[] args) {
        SpringApplication.run(SunsetLoveApplication.class, args);
    }
}
