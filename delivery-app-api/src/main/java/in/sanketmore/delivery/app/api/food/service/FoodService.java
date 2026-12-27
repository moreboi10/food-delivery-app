package in.sanketmore.delivery.app.api.food.service;

import in.sanketmore.delivery.app.api.food.dto.FoodRequest;
import in.sanketmore.delivery.app.api.food.dto.FoodResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface FoodService {

    String uploadFile(MultipartFile file);

   FoodResponse addFood(FoodRequest request, MultipartFile file);

   List<FoodResponse> readFoods();

    FoodResponse readFood(String id);

    boolean deleteFile(String filename);

    void deleteFood(String id);
}
