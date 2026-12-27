package in.sanketmore.delivery.app.api.food.service;

import in.sanketmore.delivery.app.api.auth.io.AuthenticationFacadeImpl;
import in.sanketmore.delivery.app.api.exceptionhandler.RestaurantDoesNotExist;
import in.sanketmore.delivery.app.api.exceptionhandler.UserNotFoundException;
import in.sanketmore.delivery.app.api.food.entity.Food;
import in.sanketmore.delivery.app.api.food.dto.FoodRequest;
import in.sanketmore.delivery.app.api.food.dto.FoodResponse;
import in.sanketmore.delivery.app.api.food.repository.FoodRepository;
import in.sanketmore.delivery.app.api.restaurant.Repository.RestaurantRepository;
import in.sanketmore.delivery.app.api.restaurant.entity.Restaurant;
import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import in.sanketmore.delivery.app.api.user.repository.UserRepository;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectResponse;
//import software.amazon.awssdk.services.s3.*;

import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FoodServiceImpl implements FoodService {


    private final FoodRepository foodRepository;
    private final S3Client s3Client;
    private final AuthenticationFacadeImpl auth;
    private final UserRepository userRepo;
    private final RestaurantRepository restaurantRepo;


    @Value("${aws.s3.bucketname}")
    private String bucketName;

    @Override
    public String uploadFile(MultipartFile file) {
       String filenameExtension =  file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf(".")+1);

        String key = UUID.randomUUID().toString()+"."+filenameExtension;

        try{
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .acl("public-read")
                    .contentType(file.getContentType())
                    .build();

            PutObjectResponse response = s3Client.putObject(putObjectRequest, RequestBody.fromBytes(file.getBytes()));

            if (response.sdkHttpResponse().isSuccessful()) {
                return "https://"+bucketName+".s3.amazonaws.com/"+key;
            }
            else {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong .....file upload failed ");
            }
        }catch (IOException ex){
        throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "An error occured while loading the response", ex);
        }
    }

    @Override
    @CacheEvict(value = "foods", allEntries = true)
    public FoodResponse addFood(FoodRequest request, MultipartFile file) {

        Food newFood = convertToEntity(request);
        String imageUrl = uploadFile(file);
        newFood.setImageUrl(imageUrl);

        newFood = foodRepository.save(newFood);

        return convertToResponse(newFood);
    }



    @Override
    @Cacheable(value = "foods" , key = "'all'")
    public List<FoodResponse> readFoods() {
        List<Food> databaseEntries = foodRepository.findAll();
        return databaseEntries.stream().map(object -> convertToResponse(object)).collect(Collectors.toList());
    }

    @Override
    @Cacheable(value = "foods" , key = "#id")
    public FoodResponse readFood(String id) {
        Food existingFood = foodRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Food not found"));
        return convertToResponse(existingFood);

    }

    @Override
    public boolean deleteFile(String name) {
        DeleteObjectRequest deleteObjectRequest = DeleteObjectRequest.builder()
                .bucket(bucketName)
                .key(name)
                .build();

        s3Client.deleteObject(deleteObjectRequest);
        return true;
    }

    @Override
    @Caching(
            evict = {
                    @CacheEvict(value = "foods" , key = "#id"),
                    @CacheEvict(value = "foods" , allEntries = true)
            }
    )
    public void deleteFood(String id) {
        FoodResponse response = readFood(id);
        String imageUrl = response.getImageUrl();
        String filename = imageUrl.substring(imageUrl.lastIndexOf("/")+1);
        boolean isFileDelete = deleteFile(filename);
        if (isFileDelete) {
            foodRepository.deleteById(response.getId());
        }
    }

    private Food convertToEntity(FoodRequest foodRequest) {
        return Food.builder()
                .restaurantId(getRestaurantId())
                .name(foodRequest.getName())
                .description(foodRequest.getDescription())
                .price(foodRequest.getPrice())
                .category(foodRequest.getCategory())
                .build();
    }

    private FoodResponse convertToResponse(Food food) {
        return FoodResponse.builder()
                .id(food.getId())
                .restaurantId(food.getRestaurantId())
                .name(food.getName())
                .description(food.getDescription())
                .category(food.getCategory())
                .price(food.getPrice())
                .imageUrl(food.getImageUrl())
                .build();
    }


    private String getRestaurantId(){
        UserEntity currentRestaurantOwner = getLoggedInUser();
        Restaurant currentRestaurant = restaurantRepo.findByOwnerId(currentRestaurantOwner.getUserId()).orElseThrow(() -> new RestaurantDoesNotExist("Restaurant Does Not Exist"));
        return currentRestaurant.getRestaurantId();
    }

    public UserEntity getLoggedInUser(){
        String currentUserEmail = auth.getAuthentication().getName();
        return userRepo.findByEmail(currentUserEmail)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
    }
}
